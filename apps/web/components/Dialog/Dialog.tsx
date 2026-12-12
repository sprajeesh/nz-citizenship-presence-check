import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type DialogProps = {
  open: boolean;
  /** Called for Escape and backdrop clicks while open. */
  onClose: () => void;
  /** Id of the element that names the dialog. */
  labelledBy: string;
  describedBy?: string;
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
};

/** True when the pointer is over the dialog's own vertical scrollbar. */
function onScrollbar(e: MouseEvent, el: HTMLDialogElement | null) {
  if (!el || el.scrollHeight <= el.clientHeight) return false; // nothing to scroll, no scrollbar
  return e.clientX >= el.getBoundingClientRect().left + el.clientLeft + el.clientWidth;
}

const SIZES = { sm: '28rem', md: '32rem', lg: '40rem' } as const;

/**
 * Accessible modal on the native `<dialog>`: focus is trapped, Escape closes and focus returns to
 * the opener. Centred on larger screens, a bottom sheet on phones.
 */
export function Dialog({
  open,
  onClose,
  labelledBy,
  describedBy,
  size = 'md',
  children,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const openRef = useRef(open);
  const pressedBackdrop = useRef(false);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) {
      if (typeof el.showModal === 'function') el.showModal();
      else el.setAttribute('open', '');
    } else if (!open && el.open) {
      if (typeof el.close === 'function') el.close();
      else el.removeAttribute('open');
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      // The `close` event also fires when we close it ourselves; only react to user-driven closes.
      onClose={() => openRef.current && onClose()}
      // Close only when the press and the release both landed on the backdrop, so dragging from
      // inside or grabbing the scrollbar never discards what the user typed.
      onMouseDown={(e) => {
        pressedBackdrop.current = e.target === ref.current && !onScrollbar(e, ref.current);
      }}
      onClick={(e) => {
        if (e.target === ref.current && pressedBackdrop.current) onClose();
        pressedBackdrop.current = false;
      }}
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
