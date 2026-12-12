import type { MouseEventHandler, ReactEventHandler, ReactNode, Ref } from 'react';
import { cn } from '@/lib/cn';

/** Ref and event handlers that `useModalDialog` (a container hook) hands to the dialog. */
export type DialogBindings = {
  ref: Ref<HTMLDialogElement>;
  onMouseDown: MouseEventHandler<HTMLDialogElement>;
  onClick: MouseEventHandler<HTMLDialogElement>;
  onClose: ReactEventHandler<HTMLDialogElement>;
};

export type DialogProps = {
  bindings: DialogBindings;
  /** Id of the element that names the dialog. */
  labelledBy: string;
  describedBy?: string;
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
};

const SIZES = { sm: '28rem', md: '32rem', lg: '40rem' } as const;

/**
 * Markup for a modal on the native `<dialog>`: centred on larger screens, a bottom sheet on
 * phones. Opening, closing and focus are handled by the container that owns `bindings`.
 */
export function Dialog({ bindings, labelledBy, describedBy, size = 'md', children }: DialogProps) {
  return (
    <dialog
      ref={bindings.ref}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onMouseDown={bindings.onMouseDown}
      onClick={bindings.onClick}
      onClose={bindings.onClose}
      style={{ width: `min(${SIZES[size]}, calc(100vw - 2rem))` }}
      className={cn(
        'kcp-dialog m-auto max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-card border border-border bg-surface p-0 text-text',
        'max-sm:mb-0 max-sm:mt-auto max-sm:max-h-[92dvh] max-sm:!w-full max-sm:max-w-full max-sm:rounded-b-none',
      )}
    >
      <div className="p-5 sm:p-6">{children}</div>
    </dialog>
  );
}
