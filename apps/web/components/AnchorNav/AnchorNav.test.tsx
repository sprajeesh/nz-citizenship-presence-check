import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AnchorNav } from './AnchorNav';

describe('AnchorNav', () => {
  it('links each item to its section', () => {
    render(<AnchorNav label="Topics" items={[{ id: 'privacy', label: 'Privacy' }]} />);
    expect(screen.getByRole('navigation', { name: 'Topics' })).toBeInTheDocument();
    const link = screen.getByRole('link', { name: 'Privacy' });
    expect(link).toHaveAttribute('href', '#privacy');
    expect(link).toHaveAttribute('data-scroll-to', 'privacy');
  });
});
