import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: process.env.KOTOBA_BASE || '/',
  build: { rollupOptions: { output: { manualChunks(id) {
    if(id.includes('/src/content/strokes/'))return 'stroke-diagrams';
    if(id.includes('/src/content/'))return 'study-content';
    if(/node_modules\/(?:recharts|victory-vendor|d3-[^/]+|decimal\.js-light|es-toolkit)\//.test(id))return 'charts';
    if(id.includes('/node_modules/'))return 'dependencies';
  } } } },
  plugins: [react(), tailwind(), VitePWA({
    registerType: 'autoUpdate',
    workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2,webmanifest}'] },
    manifest: {
      name: 'KOTOBA – Học tiếng Nhật', short_name: 'KOTOBA',
      lang: 'vi', display: 'standalone', background_color: '#FAF8F3',
      theme_color: '#FAF8F3',
      icons: [
        { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
      ],
    },
  })],
});
