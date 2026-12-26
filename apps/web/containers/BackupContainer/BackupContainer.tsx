'use client';

import { Download, Upload } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { Button } from '@/components/Button/Button';
import { Callout } from '@/components/Callout/Callout';
import { RestoreDialog } from '@/components/RestoreDialog/RestoreDialog';
import type { PlannerApi } from '@/containers/PlannerContainer/usePlannerState';
import { useModalDialog } from '@/containers/DialogContainer/useModalDialog';
import {
  MAX_BACKUP_BYTES,
  backupFilename,
  buildBackup,
  parseBackup,
  type ParseResult,
} from '@/lib/backup';
import { downloadText } from '@/lib/download';
import { DEFAULT_SETTINGS } from '@/lib/state';
import { todayIso } from '@/lib/today';

type Message = { tone: 'ok' | 'bad'; text: string };

/** Download a full backup, or restore one after checking it. Separate from the trip paste import. */
export function BackupContainer({ planner }: { planner: PlannerApi }) {
  const { state, actions } = planner;
  const [message, setMessage] = useState<Message | null>(null);
  const [open, setOpen] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [result, setResult] = useState<ParseResult | null>(null);
  const [confirming, setConfirming] = useState(false);
  const readId = useRef(0);
  const hintId = useId();
  // Trips alone are not a usable plan: nothing can be worked out without the residence date.
  const canDownload = state.residenceStart !== '';

  const customSettings = (
    Object.keys(DEFAULT_SETTINGS) as Array<keyof typeof DEFAULT_SETTINGS>
  ).some((k) => state.settings[k] !== DEFAULT_SETTINGS[k]);
  const hasPlan = state.residenceStart !== '' || state.trips.length > 0 || customSettings;

  function close() {
    readId.current++;
    setOpen(false);
    setConfirming(false);
    setFileName(null);
    setResult(null);
  }
  const dialog = useModalDialog(open, close);

  function download() {
    const built = buildBackup(state, new Date());
    if (!built.ok) {
      setMessage({ tone: 'bad', text: built.message });
      return;
    }
    const name = backupFilename(todayIso());
    if (!downloadText(name, built.json)) {
      setMessage({ tone: 'bad', text: 'This browser could not start the download. Try again.' });
      return;
    }
    setMessage({
      tone: 'ok',
      text: `Downloaded ${name}. It contains your travel dates and is not encrypted, so keep it private.`,
    });
  }

  async function choose(file: File) {
    const id = ++readId.current;
    setConfirming(false);
    // Drop the previous file's result now, so it cannot be restored while this one is being read.
    setResult(null);
    setFileName(file.name);
    if (file.size > MAX_BACKUP_BYTES) {
      setResult(parseBackup(' '.repeat(MAX_BACKUP_BYTES + 1)));
      return;
    }
    let text: string;
    try {
      text = await file.text();
    } catch {
      if (id === readId.current) {
        setResult({ ok: false, errors: ['This file could not be read. Choose it again.'] });
      }
      return;
    }
    if (id === readId.current) setResult(parseBackup(text));
  }

  function restore() {
    if (!result?.ok) return;
    actions.replaceState(result.backup.state);
    close();
    setMessage({ tone: 'ok', text: 'Backup restored. Your plan has been replaced.' });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          title={
            canDownload
              ? 'Save your residence date, trips and settings to a file'
              : 'Enter your residence visa start date first'
          }
          icon={<Download size={16} />}
          onClick={download}
          disabled={!canDownload}
          aria-describedby={canDownload ? undefined : hintId}
        >
          Download backup
        </Button>
        <Button
          title="Load a plan from a backup file"
          icon={<Upload size={16} />}
          onClick={() => {
            setMessage(null);
            setOpen(true);
          }}
        >
          Restore backup
        </Button>
      </div>
      {canDownload ? null : (
        <p id={hintId} className="text-sm text-muted">
          Enter your residence visa start date to download a backup.
        </p>
      )}
      <p className="text-sm text-muted">
        A backup is a JSON file of your residence date, trips and settings. It holds personal travel
        dates and is not encrypted. To add trips from a spreadsheet, use Import in your trips list
        instead.
      </p>
      <div aria-live="polite">
        {message ? (
          message.tone === 'bad' ? (
            <Callout tone="bad" alert>
              {message.text}
            </Callout>
          ) : (
            <p className="text-sm font-medium text-ok">{message.text}</p>
          )
        ) : null}
      </div>
      <RestoreDialog
        dialog={dialog}
        fileName={fileName}
        result={result}
        replacing={
          hasPlan
            ? {
                trips: state.trips.length,
                hasResidence: !!state.residenceStart,
                hasSettings: customSettings,
              }
            : null
        }
        confirming={confirming}
        onFile={choose}
        onContinue={() => setConfirming(true)}
        onBack={() => setConfirming(false)}
        onRestore={restore}
        onClose={close}
      />
    </div>
  );
}
