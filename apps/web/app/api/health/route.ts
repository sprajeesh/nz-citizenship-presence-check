import pkg from '../../../package.json';

/** Uptime check. Reads nothing from the request and logs nothing. */
export function GET() {
  return Response.json(
    { ok: true, version: pkg.version },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
