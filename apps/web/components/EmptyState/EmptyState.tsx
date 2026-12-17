import { TextLink } from '@/components/TextLink/TextLink';
import { GOVT_NZ_ELIGIBILITY_CHECK_URL } from '@/lib/links';

export { GOVT_NZ_ELIGIBILITY_CHECK_URL };

export function EmptyState() {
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
      <TextLink href={GOVT_NZ_ELIGIBILITY_CHECK_URL} external className="min-h-control text-sm">
        Official DIA eligibility check
      </TextLink>
    </div>
  );
}
