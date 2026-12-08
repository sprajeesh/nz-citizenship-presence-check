import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Legend } from './Legend';

describe('Legend', () => {
  it('explains every cell state in words', () => {
    render(<Legend />);
    const list = screen.getByRole('list', { name: 'Calendar legend' });
    for (const text of [
      'Eligible',
      'Thin margin',
      'Not eligible',
      'Unavailable',
      'Best date',
      'Planned trip',
    ]) {
      expect(list).toHaveTextContent(text);
    }
  });
});
