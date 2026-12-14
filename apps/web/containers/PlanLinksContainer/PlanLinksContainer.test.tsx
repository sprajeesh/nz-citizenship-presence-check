import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PlanLinksContainer } from './PlanLinksContainer';

function setup() {
  const navigate = vi.fn();
  const scrollIntoView = vi.fn();
  Element.prototype.scrollIntoView = scrollIntoView;
  render(
    <>
      <PlanLinksContainer navigate={navigate} />
      <a href="/about" data-carry-plan>
        About
      </a>
      <a href="/faq#x" data-carry-plan>
        Fixed
      </a>
      <a href="https://example.com/" data-carry-plan>
        External
      </a>
      <a href="#topic" data-scroll-to="topic">
        Topic
      </a>
      <h2 id="topic">Topic</h2>
      <main id="main" tabIndex={-1}>
        Main
      </main>
      <a href="#main" data-scroll-to="main">
        Skip
      </a>
    </>,
  );
  return { navigate, scrollIntoView };
}

afterEach(() => {
  window.location.hash = '';
});

describe('PlanLinksContainer', () => {
  it('carries the current hash onto an in-site link', () => {
    window.location.hash = '#plan123';
    const { navigate } = setup();
    fireEvent.click(screen.getByText('About'));
    expect(navigate).toHaveBeenCalledWith('/about#plan123');
  });

  it('leaves links alone when there is no hash, or the link has its own or is external', () => {
    const { navigate } = setup();
    fireEvent.click(screen.getByText('About'));
    window.location.hash = '#plan123';
    fireEvent.click(screen.getByText('Fixed'));
    fireEvent.click(screen.getByText('External'));
    expect(navigate).not.toHaveBeenCalled();
  });

  it('ignores modified clicks so new-tab behaviour still works', () => {
    window.location.hash = '#plan123';
    const { navigate } = setup();
    fireEvent.click(screen.getByText('About'), { ctrlKey: true });
    expect(navigate).not.toHaveBeenCalled();
  });

  it('scrolls to a topic without changing the hash', () => {
    window.location.hash = '#plan123';
    const { navigate, scrollIntoView } = setup();
    fireEvent.click(screen.getByText('Topic', { selector: 'a' }));
    expect(scrollIntoView).toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
    expect(window.location.hash).toBe('#plan123');
  });

  it('moves focus to a focusable target without changing the hash (skip link)', () => {
    window.location.hash = '#plan123';
    const { navigate } = setup();
    fireEvent.click(screen.getByText('Skip'));
    expect(screen.getByRole('main')).toHaveFocus();
    expect(navigate).not.toHaveBeenCalled();
    expect(window.location.hash).toBe('#plan123');
  });

  it('puts the hash in the href before a middle or modified click, and keeps it current', () => {
    window.location.hash = '#plan123';
    const { navigate } = setup();
    const about = screen.getByText('About');
    fireEvent.pointerDown(about, { button: 1 });
    expect(about).toHaveAttribute('href', '/about#plan123');

    window.location.hash = '#plan456';
    fireEvent.focusIn(about);
    expect(about).toHaveAttribute('href', '/about#plan456');

    // A later plain click still navigates with the current hash, not the stale one.
    fireEvent.click(about);
    expect(navigate).toHaveBeenCalledWith('/about#plan456');

    window.location.hash = '';
    fireEvent.pointerDown(about);
    expect(about).toHaveAttribute('href', '/about');
  });

  it('does not touch links that have their own hash or are external', () => {
    window.location.hash = '#plan123';
    setup();
    fireEvent.pointerDown(screen.getByText('Fixed'));
    fireEvent.pointerDown(screen.getByText('External'));
    expect(screen.getByText('Fixed')).toHaveAttribute('href', '/faq#x');
    expect(screen.getByText('External')).toHaveAttribute('href', 'https://example.com/');
  });
});
