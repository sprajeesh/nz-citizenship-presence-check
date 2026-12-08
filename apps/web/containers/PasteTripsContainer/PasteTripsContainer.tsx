'use client';

import { ClipboardPaste } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/Button/Button';
import { PasteDialog } from '@/components/PasteDialog/PasteDialog';
import { parseTrips } from '@/lib/paste';

export type PasteTripsContainerProps = {
  onImport: (rows: Array<{ left: string; returned: string }>) => void;
};

/** Owns the paste text, parses it for the preview and hands valid rows to the planner. */
export function PasteTripsContainer({ onImport }: PasteTripsContainerProps) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const rows = useMemo(() => parseTrips(text), [text]);

  function close() {
    setOpen(false);
    setText('');
  }

  function importRows() {
    const valid = rows.flatMap((r) =>
      r.error || !r.left || !r.returned ? [] : [{ left: r.left, returned: r.returned }],
    );
    onImport(valid);
    close();
  }

  return (
    <>
      <Button icon={<ClipboardPaste size={16} />} onClick={() => setOpen(true)}>
        Paste trips
      </Button>
      <PasteDialog
        open={open}
        text={text}
        rows={rows}
        onTextChange={setText}
        onImport={importRows}
        onClose={close}
      />
    </>
  );
}
