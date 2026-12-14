import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BRAND_NAME } from '@/lib/brand';
import { formatVersion } from '@/lib/version';
import { BrandMark, BrandName } from './BrandMark';

describe('BrandMark', () => {
  it('is a decorative logo at 44px by default', () => {
    const { container } = render(<BrandMark />);
    const img = container.querySelector('img');
    expect(img).toHaveAttribute('src', '/logo-mark.svg');
    expect(img).toHaveAttribute('alt', '');
    expect(img).toHaveAttribute('width', '44');
    expect(img).toHaveAttribute('height', '44');
  });

  it('takes a custom size', () => {
    const { container } = render(<BrandMark size={24} />);
    expect(container.querySelector('img')).toHaveAttribute('width', '24');
  });
});

describe('BrandName', () => {
  it('shows the product name and version', () => {
    render(<BrandName />);
    const version = screen.getByText(formatVersion());
    expect(version).not.toHaveAttribute('aria-hidden');
    expect(version.parentElement).toHaveTextContent(BRAND_NAME);
  });

  it('can hide the version from assistive tech', () => {
    render(<BrandName hideVersion />);
    expect(screen.getByText(formatVersion())).toHaveAttribute('aria-hidden', 'true');
  });
});
