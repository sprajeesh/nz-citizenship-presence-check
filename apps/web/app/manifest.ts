import type { MetadataRoute } from 'next';
import {
  BRAND_BACKGROUND_COLOR,
  BRAND_DESCRIPTION,
  BRAND_NAME,
  BRAND_THEME_COLOR,
} from '@/lib/brand';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: BRAND_NAME,
    short_name: 'Citizen Planner',
    description: BRAND_DESCRIPTION,
    start_url: '/',
    display: 'standalone',
    background_color: BRAND_BACKGROUND_COLOR,
    theme_color: BRAND_THEME_COLOR,
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
