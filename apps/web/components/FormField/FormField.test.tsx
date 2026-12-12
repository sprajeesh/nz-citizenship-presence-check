import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FormField, describedBy } from './FormField';

describe('FormField', () => {
  it('labels the control and renders hint and error', () => {
    render(
      <FormField id="x" label="Name" hint="Helpful" error="Oops">
        <input id="x" aria-describedby={describedBy('x', { hint: true, error: true })} />
      </FormField>,
    );
    expect(screen.getByLabelText('Name')).toHaveAccessibleDescription('Helpful Oops');
  });

  it('describedBy is undefined when there is nothing to describe', () => {
    expect(describedBy('x', {})).toBeUndefined();
  });
});
