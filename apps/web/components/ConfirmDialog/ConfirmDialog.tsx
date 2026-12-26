import { useId } from 'react';
import { TriangleAlert } from 'lucide-react';
import { Button } from '@/components/Button/Button';
import { DialogActions } from '@/components/DialogActions/DialogActions';
import { DialogHeader } from '@/components/DialogHeader/DialogHeader';
import { IconTile } from '@/components/IconTile/IconTile';
import { Dialog, type DialogBindings } from '@/components/Dialog/Dialog';

export type ConfirmDialogProps = {
  dialog: DialogBindings;
  title: string;
  description: string;
  confirmLabel: string;
  /** Tooltip for the confirm button: what happens when it is pressed. */
  confirmHint: string;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Modal confirmation for destructive actions. Cancel is the default; Escape cancels. */
export function ConfirmDialog({
  dialog,
  title,
  description,
  confirmLabel,
  confirmHint,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const titleId = useId();
  const descId = useId();
  return (
    <Dialog bindings={dialog} labelledBy={titleId} describedBy={descId} size="sm">
      <DialogHeader
        titleId={titleId}
        title={title}
        description={description}
        descriptionId={descId}
        icon={
          <IconTile tone="bad">
            <TriangleAlert size={18} />
          </IconTile>
        }
      />
      <div className="mt-6">
        <DialogActions>
          <Button title="Close and change nothing" autoFocus onClick={onCancel}>
            Cancel
          </Button>
          <Button title={confirmHint} variant="danger-solid" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </DialogActions>
      </div>
    </Dialog>
  );
}
