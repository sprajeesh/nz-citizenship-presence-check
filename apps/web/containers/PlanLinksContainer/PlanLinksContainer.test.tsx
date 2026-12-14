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
});
