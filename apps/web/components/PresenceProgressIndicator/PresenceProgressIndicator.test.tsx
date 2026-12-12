import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PresenceProgressIndicator } from './PresenceProgressIndicator';

describe('PresenceProgressIndicator', () => {
  it('shows actual and required values and a text status, not just colour', () => {
    render(
      <PresenceProgressIndicator
        label="Year 2"
        value={210}
        required={240}
        tone="warn"
        status="30 days short"
      />,
    );
    expect(screen.getByText(/210 \/ 240 days · 30 days short/)).toBeInTheDocument();
    const meter = screen.getByRole('meter', { name: 'Year 2' });
    expect(meter).toHaveAttribute('aria-valuenow', '210');
    expect(meter).toHaveAttribute('aria-valuetext', expect.stringContaining('30 days short'));
  });
  it('places the requirement marker and scales past it when exceeded', () => {
    render(
      <PresenceProgressIndicator label="Y" value={360} required={240} tone="ok" status="Passed" />,
    );
    expect(screen.getByTestId('requirement-marker')).toHaveStyle({ left: '66.66666666666666%' });
  });
  it('keeps the marker inside the track when the requirement fills it', () => {
    render(
      <PresenceProgressIndicator label="Y" value={100} required={240} tone="bad" status="short" />,
    );
    const marker = screen.getByTestId('requirement-marker');
    expect(marker).toHaveStyle({ right: '0px' });
    expect(marker.style.left).toBe('');
  });
});
