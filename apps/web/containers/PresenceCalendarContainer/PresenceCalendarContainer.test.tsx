import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { analyze } from '@/lib/analysis';
import { exampleState } from '@/lib/testState';
import { PresenceCalendarContainer } from './PresenceCalendarContainer';

const input = analyze(exampleState(), '2026-12-08')!.input;
const setup = () =>
  render(
    <PresenceCalendarContainer input={input} today="2026-12-08" applicationDate="2027-04-10" />,
  );

describe('PresenceCalendarContainer', () => {
  it('starts on the current month and moves by month and year within the range', async () => {
    setup();
    expect(screen.getByRole('heading', { name: 'December 2026' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Next month' }));
    expect(screen.getByRole('heading', { name: 'January 2027' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Previous year' }));
    expect(screen.getByRole('heading', { name: 'January 2026' })).toBeInTheDocument();
  });

  it('stops at the end of the counted window', async () => {
    setup();
    for (let i = 0; i < 5; i++)
      await userEvent.click(screen.getByRole('button', { name: 'Next month' }));
    expect(screen.getByRole('heading', { name: 'April 2027' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled();
    expect(
      screen.getByText(/10 April 2027, in New Zealand, earliest potential application date/),
    ).toBeInTheDocument();
  });

  it('shows trip dates and duration when a trip day is selected', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Previous year' }));
    await userEvent.click(screen.getByRole('button', { name: 'Previous year' }));
    await userEvent.click(screen.getByRole('button', { name: 'Previous year' }));
    await userEvent.click(screen.getByRole('button', { name: 'Previous year' }));
    expect(screen.getByRole('heading', { name: 'December 2022' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Previous month' }));
    await userEvent.click(screen.getByRole('button', { name: 'Previous month' }));
    await userEvent.click(screen.getByRole('button', { name: 'Previous month' }));
    await userEvent.click(screen.getByRole('button', { name: 'Previous month' }));
    await userEvent.click(screen.getByRole('button', { name: 'Previous month' }));
    await userEvent.click(screen.getByRole('button', { name: 'Previous month' }));
    await userEvent.click(screen.getByRole('button', { name: 'Previous month' }));
    await userEvent.click(screen.getByRole('button', { name: 'Previous month' }));
    await userEvent.click(screen.getByRole('button', { name: /^15 April 2022/ }));
    expect(screen.getByText('Trip: 70 days')).toBeInTheDocument();
  });
});
