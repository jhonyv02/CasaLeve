// Keep the same application identity across all five markets.
export const PWA_MANIFEST = {
  id: '/', name: 'CasaLeve', short_name: 'CasaLeve',
  description: 'CasaLeve — Home cleaning and organization',
  theme_color: '#FAF5ED', background_color: '#FAF5ED',
  display: 'standalone' as const, start_url: '/', scope: '/',
  icons: [
    {src:'/pwa-192x192.png',sizes:'192x192',type:'image/png',purpose:'any' as const},
    {src:'/pwa-512x512.png',sizes:'512x512',type:'image/png',purpose:'any' as const},
    {src:'/pwa-maskable-512x512.png',sizes:'512x512',type:'image/png',purpose:'maskable' as const},
  ],
};
export const PWA_GLOB_PATTERNS = ['**/*.{js,css,html,ico,png,svg,jpg,jpeg,webp,woff2,mp3}'];
// Reference mockups are not needed at runtime; do not consume mobile data caching them.
export const PWA_GLOB_IGNORES = ['**/node_modules/**/*','**/sw.js','**/workbox-*.js','assets/aistudio/*.png'];
// Workbox tests pathname + search. Do not return app HTML for APIs or checkout routes.
export const PWA_NAVIGATION_PATTERN = /^\/(?:br|de|es|mx|us)?\/?(?:\?.*)?$/;
export function isAppleMobile(ua: string, platform: string, touchPoints: number): boolean {
  return /iphone|ipad|ipod/i.test(ua) || (platform === 'MacIntel' && touchPoints > 1);
}
