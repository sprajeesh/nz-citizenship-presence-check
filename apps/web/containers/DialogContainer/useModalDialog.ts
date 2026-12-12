import { useEffect, useMemo, useRef, type MouseEvent } from 'react';
import type { DialogBindings } from '@/components/Dialog/Dialog';

/** True when the pointer is over the dialog's own vertical scrollbar. */
function onScrollbar(e: MouseEvent<HTMLDialogElement>, el: HTMLDialogElement | null) {
  if (!el || el.scrollHeight <= el.clientHeight) return false; // nothing to scroll
  return e.clientX >= el.getBoundingClientRect().left + el.clientLeft + el.clientWidth;
}

/**
 * Drives a native modal `<dialog>`: opens and closes it with `open`, reports Escape and backdrop
 * closes through `onClose`, and ignores presses that start inside the dialog or on its scrollbar.
 * Focus is trapped while open and returned to the opener by the browser.
 */
export function useModalDialog(open: boolean, onClose: () => void): DialogBindings {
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

  return useMemo(
    () => ({
      ref,
      onMouseDown: (e) => {
        pressedBackdrop.current = e.target === ref.current && !onScrollbar(e, ref.current);
      },
      onClick: (e) => {
        if (e.target === ref.current && pressedBackdrop.current) onClose();
        pressedBackdrop.current = false;
      },
      // `close` also fires when we close it ourselves; only react to user-driven closes.
      onClose: () => {
        if (openRef.current) onClose();
      },
    }),
    [onClose],
  );
}
