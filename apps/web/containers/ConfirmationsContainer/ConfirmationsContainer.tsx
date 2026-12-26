'use client';

import { ConfirmDialog } from '@/components/ConfirmDialog/ConfirmDialog';
import { useModalDialog } from '@/containers/DialogContainer/useModalDialog';
import type { PlannerApi } from '@/containers/PlannerContainer/usePlannerState';

/**
 * The confirmations for actions that would discard what the user has entered. They live here, once,
 * so every place that offers Reset asks the same question in the same words.
 */
export function ConfirmationsContainer({ planner }: { planner: PlannerApi }) {
  const { confirm, confirmPending, actions } = planner;
  const resetDialog = useModalDialog(confirm === 'reset', actions.cancelConfirm);
  return (
    <>
      <ConfirmDialog
        dialog={resetDialog}
        title="Reset and clear all data?"
        description="This removes your residence date and every trip, puts settings back to their defaults, turns off “Remember on this device” and deletes the copy saved in this browser, and clears the plan from the page address. Backups you downloaded are not affected. It cannot be undone."
        confirmLabel="Clear all data"
        confirmHint="Permanently delete your dates and settings"
        onCancel={actions.cancelConfirm}
        onConfirm={confirmPending}
      />
    </>
  );
}
