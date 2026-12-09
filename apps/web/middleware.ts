import { NextResponse, type NextRequest } from 'next/server';
import { STATIC_HEADERS, buildCsp, makeNonce } from '@/lib/security';

/** Adds a per-request CSP nonce and the standard security headers to every page and route. */
export function middleware(request: NextRequest) {
  const nonce = makeNonce();
  const csp = buildCsp(nonce, process.env.NODE_ENV === 'development');

  // Next.js reads the nonce from the request's CSP header and applies it to its own scripts.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('Content-Security-Policy', csp);
  requestHeaders.set('x-nonce', nonce);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set('Content-Security-Policy', csp);
  for (const [name, value] of Object.entries(STATIC_HEADERS)) response.headers.set(name, value);
  return response;
}

export const config = {
  // Static build files and public assets are covered by public/_headers instead.
  matcher: [{ source: '/((?!_next/static|_next/image|favicon.ico).*)' }],
};
