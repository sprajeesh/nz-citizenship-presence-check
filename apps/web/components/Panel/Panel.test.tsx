import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Panel } from './Panel';

describe('Panel', () => {
  it('renders a div that keeps extra classes', () => {
    render(<Panel className="text-sm">details</Panel>);
    const panel = screen.getByText('details');
    expect(panel.tagName).toBe('DIV');
    expect(panel).toHaveClass('bg-surface-2', 'text-sm');
  });

  it('renders the requested element and passes attributes through', () => {
    render(
      <Panel as="section" aria-label="Contents">
        list
      </Panel>,
    );
    expect(screen.getByRole('region', { name: 'Contents' })).toHaveTextContent('list');
  });
});
