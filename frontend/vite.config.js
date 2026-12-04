
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // generateSW mode: the manifest and the service worker are generated at build
    // time from the config below. No hand-written service worker.
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        // Precache the app shell so a reload works with the network off.
        globPatterns: ['**/*.{js,css,html,json,png,jpg,jpeg,svg,ico,webmanifest}'],
        // API responses must never be served stale, so upgrade clients immediately.
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            // Static icons/images: serve from cache first.
            urlPattern: ({ request }) => request.destination === 'image',
            handler: 'CacheFirst',
            options: {
              cacheName: 'merit-core-images',
              expiration: {
                maxEntries: 60,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // All /api/* calls (member data, verification results, passport data):
            // always try the network first, fall back to cache only when offline.
            // Must be a function, not a RegExp: Workbox's RegExpRoute refuses to
            // match a cross-origin URL unless the match starts at index 0, and the
            // API is on a different origin (:5000) from the app (:4173/:5173).
            urlPattern: ({ url }) => url.pathname.startsWith('/api/'),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'merit-core-api',
              networkTimeoutSeconds: 5,
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24,
              },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      manifest: {
        name: 'MERIT-CORE',
        short_name: 'MERIT-CORE',
        description:
          'A verified skills record connecting people, employers, and training providers.',
        start_url: '/',
        display: 'standalone',
        orientation: 'portrait-primary',
        background_color: '#f8f9fe',
        theme_color: '#14325C',
        icons: [
          {
            src: '/MERIT-icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: '/MERIT-icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    allowedHosts: true,
  },
})
