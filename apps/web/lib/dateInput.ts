import { parseDate } from '@/lib/paste';

/** ISO `YYYY-MM-DD` to the New Zealand input format `DD/MM/YYYY`; anything else becomes empty. */
export function toInputText(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '';
}

/**
 * Read typed text as an ISO date, or null. Accepts the same forms as the paste parser
 * (`12/03/2022`, `12-03-2022`, `12 Mar 2022`, `2022-03-12`).
 */
export function fromInputText(text: string): string | null {
  return parseDate(text);
}
