import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Card } from './Card';

describe('Card', () => {
  it('renders a titled section with children', () => {
    render(<Card title="Trips">content</Card>);
    expect(screen.getByRole('heading', { name: 'Trips' })).toBeInTheDocument();
    expect(screen.getByText('content')).toBeInTheDocument();
  });

  it('puts titleId on its one heading', () => {
    render(
      <Card title="Trips" titleId="trips-heading">
        content
      </Card>,
    );
    expect(screen.getByRole('heading', { name: 'Trips' })).toHaveAttribute('id', 'trips-heading');
    expect(screen.getAllByRole('heading')).toHaveLength(1);
  });

  it('omits the heading without a title', () => {
    render(<Card>only</Card>);
    expect(screen.queryByRole('heading')).toBeNull();
  });
});
