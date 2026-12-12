'use client';

import { useMemo, useState } from 'react';
import { ImportDialog } from '@/components/ImportDialog/ImportDialog';
import { useModalDialog } from '@/containers/DialogContainer/useModalDialog';
import { previewImport } from '@/lib/importPreview';
import { parseTrips } from '@/lib/paste';
import type { TripDraft } from '@/lib/state';

export type ImportTripsContainerProps = {
  open: boolean;
  existing: TripDraft[];
  /** How many more trips fit. */
  capacity: number;
  onImport: (rows: Array<{ left: string; returned: string }>) => void;
  onClose: () => void;
};

/** Owns the pasted text, previews it against existing trips and hands only new rows on. */
export function ImportTripsContainer({
  open,
  existing,
  capacity,
  onImport,
  onClose,
}: ImportTripsContainerProps) {
  const [text, setText] = useState('');
  const preview = useMemo(
    () => previewImport(parseTrips(text), existing, capacity),
    [text, existing, capacity],
  );

  function close() {
    setText('');
    onClose();
  }
  const dialog = useModalDialog(open, close);

  function importRows() {
    onImport(
      preview.flatMap((r) =>
        r.status === 'new' && r.left && r.returned ? [{ left: r.left, returned: r.returned }] : [],
      ),
    );
    setText('');
    onClose();
  }

  return (
    <ImportDialog
      dialog={dialog}
      text={text}
      preview={preview}
      onTextChange={setText}
      onImport={importRows}
      onClose={close}
    />
  );
}
