import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Badge } from './Badge';

describe('Badge', () => {
  it('renders text', () => {
    render(<Badge tone="ok">Eligible</Badge>);
    expect(screen.getByText('Eligible')).toBeInTheDocument();
  });
});
