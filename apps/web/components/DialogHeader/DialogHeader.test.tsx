import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DialogHeader } from './DialogHeader';

describe('DialogHeader', () => {
  it('renders the title with the id the dialog points at, and optional text', () => {
    render(
      <DialogHeader titleId="t" title="Add a trip" description="Pick dates" descriptionId="d" />,
    );
    expect(screen.getByRole('heading', { name: 'Add a trip' })).toHaveAttribute('id', 't');
    expect(screen.getByText('Pick dates')).toHaveAttribute('id', 'd');
  });
});
