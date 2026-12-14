'use client';

import { useEffect } from 'react';

export type PlanLinksContainerProps = {
  /** Full-page navigation. Injectable so tests need not touch `window.location`. */
  navigate?: (url: string) => void;
};

const defaultNavigate = (url: string) => window.location.assign(url);

/**
 * Keeps the plan, which lives in the URL hash, from being lost when "Remember on this device" is
 * off. Nothing is stored; the hash only travels in the URL.
 *
 * - Links opt in with `data-carry-plan`. Just before the browser can act on one (pointer down,
 *   which covers middle and right click, or keyboard focus) its `href` is set to include the
 *   current hash, so "open in new tab" carries the plan too. A plain left click then navigates
 *   with the current hash.
 * - Same-page links use `data-scroll-to`: they scroll to (and focus, if focusable) the target
 *   without touching the hash, which a `#fragment` link would otherwise overwrite. This covers
 *   FAQ topic links and the skip link.
 */
export function PlanLinksContainer({ navigate = defaultNavigate }: PlanLinksContainerProps) {
  useEffect(() => {
    const carryLink = (target: EventTarget | null) =>
      target instanceof Element ? target.closest<HTMLAnchorElement>('a[data-carry-plan]') : null;

    /** The link's destination without any hash we added; null if it has its own hash or is external. */
    const base = (link: HTMLAnchorElement) => {
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return null;
      if (url.hash && url.hash !== link.dataset.planHash) return null;
      return `${url.pathname}${url.search}`;
    };

    /** Point the link at its destination plus the current plan hash (or restore it without). */
    const sync = (event: Event) => {
      const link = carryLink(event.target);
      const path = link && base(link);
      if (!link || !path) return;
      const hash = window.location.hash;
      link.href = `${path}${hash}`;
      if (hash) link.dataset.planHash = hash;
      else delete link.dataset.planHash;
    };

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
          if (target.hasAttribute('tabindex')) target.focus({ preventScroll: true });
        }
        return;
      }

      const link = carryLink(event.target);
      const hash = window.location.hash;
      const path = link && base(link);
      if (!link || !path || !hash) return;
      event.preventDefault();
      navigate(`${path}${hash}`);
    };

    // Capture phase so these run before the router's own link handling.
    document.addEventListener('pointerdown', sync, true);
    document.addEventListener('focusin', sync, true);
    document.addEventListener('click', onClick, true);
    return () => {
      document.removeEventListener('pointerdown', sync, true);
      document.removeEventListener('focusin', sync, true);
      document.removeEventListener('click', onClick, true);
    };
  }, [navigate]);

  return null;
}
