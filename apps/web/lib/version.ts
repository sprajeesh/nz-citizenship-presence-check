/** App version, injected from `package.json` at build time by `next.config.mjs`. */
export const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION ?? '0.0.0';

export function formatVersion(version: string = APP_VERSION): string {
  return `v${version}`;
}
