import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';

initOpenNextCloudflareForDev();

/** @type {import('next').NextConfig} */
export default {
  transpilePackages: ['@kcp/domain'],
  reactStrictMode: true,
  poweredByHeader: false,
};
