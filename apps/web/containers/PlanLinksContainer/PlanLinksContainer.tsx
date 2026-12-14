'use client';

import { useEffect } from 'react';

export type PlanLinksContainerProps = {
  /** Full-page navigation. Injectable so tests need not touch `window.location`. */
  navigate?: (url: string) => void;
};

const defaultNavigate = (url: string) => window.location.assign(url);

/**
 * The plan lives in the URL hash, so in-site links must carry it or it is lost when "Remember on
 * this device" is off. Links opt in with `data-carry-plan`; this appends the current hash on a
 * plain left click. FAQ topic links (`data-scroll-to`) scroll without touching the hash, which
 * would otherwise overwrite the plan. Nothing is stored; the hash only travels in the URL.
 */
export function PlanLinksContainer({ navigate = defaultNavigate }: PlanLinksContainerProps) {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!(event.target instanceof Element)) return;

      const scroll = event.target.closest<HTMLAnchorElement>('a[data-scroll-to]');
      if (scroll) {
        const target = document.getElementById(scroll.dataset.scrollTo ?? '');
        if (target) {
          event.preventDefault();
          target.scrollIntoView();
        }
        return;
      }

      const link = event.target.closest<HTMLAnchorElement>('a[data-carry-plan]');
      const hash = window.location.hash;
      if (!link || !hash) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || url.hash) return;
      event.preventDefault();
      navigate(`${url.pathname}${url.search}${hash}`);
    };
    // Capture phase so this runs before the router's own link handling.
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [navigate]);

  return null;
}
