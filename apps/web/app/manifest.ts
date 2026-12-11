import type { MetadataRoute } from 'next';
import { BRAND_THEME_COLOR } from '@/lib/brand';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Kiwi Citizen Planner',
    short_name: 'Citizen Planner',
    description: 'Check NZ citizenship presence requirements and find the best dates to apply.',
    start_url: '/',
    display: 'standalone',
    background_color: '#f7f8fa',
    theme_color: BRAND_THEME_COLOR,
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
