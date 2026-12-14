import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

const { version } = JSON.parse(readFileSync('./package.json', 'utf8'));

/** Short hash of the last commit, or null when git isn't available. */
function commitHash() {
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return null;
  }
}

initOpenNextCloudflareForDev();

/**
 * Production builds show the plain release version; `next dev` shows
 * `<version>-<commit hash>` so a running dev build can be traced to a commit.
 */
export default function config(phase) {
  const hash = phase === PHASE_DEVELOPMENT_SERVER ? commitHash() : null;
  return {
    transpilePackages: ['@kcp/domain'],
    reactStrictMode: true,
    poweredByHeader: false,
    env: { NEXT_PUBLIC_APP_VERSION: hash ? `${version}-${hash}` : version },
  };
}
