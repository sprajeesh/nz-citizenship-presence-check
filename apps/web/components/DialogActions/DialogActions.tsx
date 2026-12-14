import type { ReactNode } from 'react';

/** Button row at the foot of a modal: stacked with the main action last on phones, inline on larger screens. */
export function DialogActions({ children }: { children: ReactNode }) {
  return <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">{children}</div>;
}
