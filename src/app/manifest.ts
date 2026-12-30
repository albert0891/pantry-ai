import type { MetadataRoute } from 'next';
import { APP_DESCRIPTION, APP_NAME, BRAND_COLORS } from '@/lib/constants/brand';

/** Lets phones and desktops install the site as an app, with its own icon and no browser bars. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: APP_NAME,
    short_name: APP_NAME,
    description: APP_DESCRIPTION,
    lang: 'en',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    theme_color: BRAND_COLORS.theme,
    background_color: BRAND_COLORS.background,
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      // Android crops this one to its own shape, so the art stays inside the safe zone.
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
