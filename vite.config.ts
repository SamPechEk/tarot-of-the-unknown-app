import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { readFileSync } from 'node:fs'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'datos-del-mazo',
      generateBundle() {
        this.emitFile({
          type: 'asset',
          fileName: 'cartas.json',
          source: readFileSync(new URL('./src/data/cartas.json', import.meta.url), 'utf8'),
        })
      },
    },
    VitePWA({
      registerType: 'autoUpdate',
      includeManifestIcons: false,
      manifest: {
        name: 'Tarot of the Unknown',
        short_name: 'Lo Desconocido',
        description: 'Tu guía de las 78 cartas, tiradas y diario personal, también sin conexión.',
        lang: 'es',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#101f19',
        theme_color: '#101f19',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          {
            src: '/icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,json,jpg,png,svg}'],
        maximumFileSizeToCacheInBytes: 3000000,
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api/],
        runtimeCaching: [
          {
            urlPattern: /\/cartas\/.*\.jpg$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'totu-cartas-v1',
              expiration: { maxEntries: 78, maxAgeSeconds: 31536000 },
            },
          },
        ],
      },
    }),
  ],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    proxy: { '/api': 'http://localhost:3001' },
  },
  preview: { host: '0.0.0.0', port: 3000, strictPort: true },
})
