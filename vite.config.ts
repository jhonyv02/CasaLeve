import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';
import {PWA_MANIFEST, PWA_GLOB_PATTERNS, PWA_GLOB_IGNORES, PWA_NAVIGATION_PATTERN} from './src/core/pwaConfig';

export default defineConfig(() => ({
  plugins: [react(), tailwindcss(), VitePWA({
    registerType: 'prompt',
    injectRegister: null,
    manifest: PWA_MANIFEST,
    workbox: {
      globPatterns: PWA_GLOB_PATTERNS,
      globIgnores: PWA_GLOB_IGNORES,
      navigateFallback: 'index.html',
      navigateFallbackAllowlist: [PWA_NAVIGATION_PATTERN],
      cleanupOutdatedCaches: true,
      clientsClaim: true,
      skipWaiting: false,
      runtimeCaching: [
        {urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i, handler: 'StaleWhileRevalidate', options: {cacheName: 'casaleve-font-css', expiration: {maxEntries: 10, maxAgeSeconds: 31536000}, cacheableResponse: {statuses: [0, 200]}}},
        {urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i, handler: 'CacheFirst', options: {cacheName: 'casaleve-font-files', expiration: {maxEntries: 20, maxAgeSeconds: 31536000}, cacheableResponse: {statuses: [0, 200]}}},
      ],
    },
    devOptions: {enabled: false},
  })],
  resolve: {alias: {'@': path.resolve(__dirname, '.')}},
  server: {hmr: process.env.DISABLE_HMR !== 'true', watch: process.env.DISABLE_HMR === 'true' ? null : {}},
}));
