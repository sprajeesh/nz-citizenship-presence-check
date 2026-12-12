import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EligibilityStatus } from './EligibilityStatus';

describe('EligibilityStatus', () => {
  it.each(['insufficient', 'not-yet', 'approaching', 'satisfied', 'attention'] as const)(
    'states %s in words',
    (status) => {
      render(<EligibilityStatus status={status} tone="neutral" label={`Label ${status}`} />);
      expect(screen.getByText(`Label ${status}`)).toHaveAttribute('data-status', status);
    },
  );
});
