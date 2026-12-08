import { ExternalLink } from 'lucide-react';
import { Button } from '@/components/Button/Button';

export type EmptyStateProps = { onLoadExample: () => void };

export const GOVT_NZ_PRESENCE_URL =
  'https://www.govt.nz/browse/passports-citizenship-and-identity/nz-citizenship/';

export function EmptyState({ onLoadExample }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-start gap-3 text-sm">
      <p>
        To apply for New Zealand citizenship by grant you must have been in New Zealand on a
        residence-class visa for at least 240 days in each of the 5 years before you apply, and
        1,350 days in total.
      </p>
      <p>
        Enter your residence visa start date and every trip outside New Zealand, and this tool shows
        which dates you could apply on and which is safest.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="primary" onClick={onLoadExample}>
          Load example
        </Button>
        <a
          href={GOVT_NZ_PRESENCE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-accent underline"
        >
          Official presence requirements and self-check
          <ExternalLink size={14} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
