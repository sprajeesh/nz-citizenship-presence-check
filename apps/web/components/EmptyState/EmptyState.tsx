import { ExternalLink, Sparkles } from 'lucide-react';
import { Button } from '@/components/Button/Button';

export type EmptyStateProps = { onLoadExample: () => void };

export const GOVT_NZ_PRESENCE_URL =
  'https://www.govt.nz/browse/passports-citizenship-and-identity/nz-citizenship/';

export function EmptyState({ onLoadExample }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-start gap-4 text-base leading-7">
      <p>
        To apply for New Zealand citizenship by grant you must have been in New Zealand on a
        residence-class visa for at least 240 days in each of the 5 years before you apply, and
        1,350 days in total.
      </p>
      <p className="text-muted">
        Enter your residence visa start date and every trip outside New Zealand, and this tool shows
        which dates you could apply on and which is safest.
      </p>
      <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
        <Button variant="primary" icon={<Sparkles size={16} />} onClick={onLoadExample}>
          Load example
        </Button>
        <a
          href={GOVT_NZ_PRESENCE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-control items-center gap-1.5 text-sm font-medium text-accent underline underline-offset-4 transition-colors duration-150 hover:text-accent-hover"
        >
          Official presence requirements and self-check
          <ExternalLink size={14} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
