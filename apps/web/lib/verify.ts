import type { DateResult } from '@kcp/domain';
import type { Analysis } from './analysis';

export type ServerScan = {
  results: DateResult[];
  windows: Array<{ from: string; to: string }>;
};

const fingerprint = (r: DateResult) =>
  `${r.date}|${r.status}|${r.margin}|${r.total}|${r.periods.map((p) => p.daysPresent).join(',')}`;

/** True when the server returned exactly the numbers the browser computed. */
export function matchesServer(local: Analysis, server: ServerScan): boolean {
  if (local.results.length !== server.results.length) return false;
  if (!local.results.every((r, i) => fingerprint(r) === fingerprint(server.results[i]!)))
    return false;
  const lw = JSON.stringify(local.windows);
  return lw === JSON.stringify(server.windows);
}

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

/** Ask the API to scan the same range. Throws if it cannot be reached or rejects the request. */
export async function fetchServerScan(
  analysis: Analysis,
  buffer: number,
  fetchImpl: typeof fetch = fetch,
) {
  const from = analysis.results[0]?.date;
  const to = analysis.results[analysis.results.length - 1]?.date;
  const res = await fetchImpl(`${API_URL}/api/v1/scan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ input: analysis.input, from, to, minMargin: buffer }),
  });
  if (!res.ok) throw new Error(`API responded ${res.status}`);
  return (await res.json()) as ServerScan;
}
