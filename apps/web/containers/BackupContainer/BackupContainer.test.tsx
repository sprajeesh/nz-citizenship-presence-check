import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildBackup } from '@/lib/backup';
import * as download from '@/lib/download';
import { exampleState } from '@/lib/testState';
import { usePlannerState } from '@/containers/PlannerContainer/usePlannerState';
import { BackupContainer } from './BackupContainer';

function Harness() {
  const planner = usePlannerState();
  return (
    <>
      <BackupContainer planner={planner} />
      <button onClick={() => planner.actions.replaceState(exampleState())}>seed</button>
      <button onClick={() => planner.actions.addTrip({ left: '2022-01-01' })}>half trip</button>
      <button onClick={() => planner.actions.setResidenceStart('2019-04-05')}>residence</button>
      <button onClick={() => planner.actions.updateSettings({ buffer: 7 })}>buffer</button>
      <output data-testid="buffer">{planner.state.settings.buffer}</output>
      <output data-testid="residence">{planner.state.residenceStart}</output>
      <output data-testid="count">{planner.state.trips.length}</output>
    </>
  );
}

const backupFile = (mutate?: (doc: Record<string, unknown>) => void, name = 'plan.json') => {
  const built = buildBackup(exampleState(), new Date('2026-12-01T00:00:00Z'));
  const doc = JSON.parse(built.ok ? built.json : '{}') as Record<string, unknown>;
  mutate?.(doc);
  return new File([JSON.stringify(doc)], name, { type: 'application/json' });
};

async function chooseFile(file: File) {
  await userEvent.click(screen.getByRole('button', { name: 'Restore backup' }));
  const dialog = screen.getByRole('dialog');
  await userEvent.upload(within(dialog).getByLabelText('Backup file'), file);
  return dialog;
}

beforeEach(() => {
  vi.spyOn(download, 'downloadText').mockReturnValue(true);
});
afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  window.history.replaceState(null, '', '/');
});

describe('BackupContainer: download', () => {
  it('downloads a valid, dated backup and warns that it is sensitive', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'seed' }));
    await userEvent.click(screen.getByRole('button', { name: 'Download backup' }));
    const [name, json] = vi.mocked(download.downloadText).mock.calls[0]!;
    expect(name).toMatch(/^kiwi-citizen-planner-backup-\d{4}-\d{2}-\d{2}\.json$/);
    expect(JSON.parse(json)).toMatchObject({ kind: 'backup', version: 1 });
    expect(screen.getByText(/not encrypted, so keep it private/)).toBeInTheDocument();
  });

  it('is disabled until the residence date is entered, even with trips', async () => {
    render(<Harness />);
    const button = screen.getByRole('button', { name: 'Download backup' });
    await userEvent.click(screen.getByRole('button', { name: 'half trip' }));
    expect(button).toBeDisabled();
    expect(button).toHaveAccessibleDescription(/Enter your residence visa start date/);
    await userEvent.click(screen.getByRole('button', { name: 'residence' }));
    expect(button).toBeEnabled();
    expect(screen.queryByText(/to download a backup/)).not.toBeInTheDocument();
  });

  it('refuses while a trip has a problem', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'residence' }));
    await userEvent.click(screen.getByRole('button', { name: 'half trip' }));
    await userEvent.click(screen.getByRole('button', { name: 'Download backup' }));
    expect(download.downloadText).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(/1 trip has a problem/);
  });

  it('reports a download the browser could not start', async () => {
    vi.mocked(download.downloadText).mockReturnValue(false);
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'residence' }));
    await userEvent.click(screen.getByRole('button', { name: 'Download backup' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/could not start the download/);
  });
});

describe('BackupContainer: restore', () => {
  it('restores straight away when there is no plan to replace', async () => {
    render(<Harness />);
    const dialog = await chooseFile(backupFile());
    expect(await within(dialog).findByText('This backup contains')).toBeInTheDocument();
    expect(within(dialog).getByText(/nothing is replaced/)).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Restore backup' }));
    expect(screen.getByTestId('count')).toHaveTextContent('4');
    expect(screen.getByTestId('residence')).toHaveTextContent('2019-04-05');
    expect(screen.getByText(/Backup restored/)).toBeInTheDocument();
  });

  it('asks before replacing an existing plan, and Back changes nothing', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'half trip' }));
    const dialog = await chooseFile(backupFile());
    await within(dialog).findByText('This backup contains');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Continue' }));
    expect(within(dialog).getByText('Replace your current plan?')).toBeInTheDocument();
    expect(within(dialog).getByText(/does not merge/)).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Back' }));
    expect(screen.getByTestId('count')).toHaveTextContent('1');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Continue' }));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Replace my plan' }));
    expect(screen.getByTestId('count')).toHaveTextContent('4');
  });

  it('cancelling leaves the plan alone', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'seed' }));
    const dialog = await chooseFile(backupFile((d) => (d.trips = [])));
    await within(dialog).findByText('This backup contains');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(screen.getByTestId('count')).toHaveTextContent('4');
  });

  it.each([
    ['malformed JSON', new File(['{nope'], 'x.json'), /not valid JSON/],
    ['an unsupported version', backupFile((d) => (d.version = 9)), /newer version/],
    [
      'an invalid record',
      backupFile((d) => (d.trips = [{ left: '2022-02-31', returned: '2022-03-01' }])),
      /real calendar date/,
    ],
    [
      'a duplicate record',
      backupFile((d) => {
        const t = { left: '2022-01-01', returned: '2022-01-05', planned: false };
        d.trips = [t, t];
      }),
      /duplicates/,
    ],
  ])('rejects %s and keeps the existing plan intact', async (_n, file, message) => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'seed' }));
    const dialog = await chooseFile(file);
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(/nothing was changed/);
    expect(within(dialog).getByText(message)).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Continue' })).toBeDisabled();
    expect(screen.getByTestId('count')).toHaveTextContent('4');
    expect(screen.getByTestId('residence')).toHaveTextContent('2019-04-05');
  });

  it('a later good file replaces an earlier bad one', async () => {
    render(<Harness />);
    const dialog = await chooseFile(new File(['{nope'], 'bad.json'));
    await within(dialog).findByRole('alert');
    await userEvent.upload(within(dialog).getByLabelText('Backup file'), backupFile());
    await waitFor(() => expect(within(dialog).queryByRole('alert')).not.toBeInTheDocument());
    expect(within(dialog).getByRole('button', { name: 'Restore backup' })).toBeEnabled();
  });

  it('treats changed settings as an existing plan and asks first', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'buffer' }));
    const dialog = await chooseFile(backupFile());
    await within(dialog).findByText('This backup contains');
    expect(
      within(dialog).getByText(/will replace your current plan \(changed settings\)/),
    ).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Continue' }));
    expect(screen.getByTestId('buffer')).toHaveTextContent('7');
    expect(within(dialog).getByText(/changed settings will be removed/)).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Replace my plan' }));
    expect(screen.getByTestId('buffer')).toHaveTextContent('0');
  });

  it('cannot restore the previous file while a newly chosen one is still being read', async () => {
    render(<Harness />);
    const dialog = await chooseFile(backupFile());
    await within(dialog).findByText('This backup contains');
    const slow = new File(['{}'], 'slow.json', { type: 'application/json' });
    slow.text = () => new Promise<string>(() => {});
    await userEvent.upload(within(dialog).getByLabelText('Backup file'), slow);
    expect(within(dialog).getByText('Selected: slow.json')).toBeInTheDocument();
    expect(within(dialog).queryByText('This backup contains')).not.toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Restore backup' })).toBeDisabled();
  });
});
