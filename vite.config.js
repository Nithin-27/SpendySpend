import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// A compact build stamp (e.g. "2026-12-06 14:30") baked in at build time,
// shown tiny in the footer so you can confirm a fresh deploy actually loaded.
const BUILD_ID = new Date().toISOString().slice(0, 16).replace('T', ' ');

// https://vite.dev/config/
export default defineConfig({
  define: {
    __BUILD_ID__: JSON.stringify(BUILD_ID),
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',          // the app updates itself when you deploy a new version
      includeAssets: ['app-icon.svg', 'favicon.svg'],
      manifest: {
        name: 'SpendySpend',
        short_name: 'SpendySpend',
        description: 'Know where your money actually goes.',
        theme_color: '#0f7a5f',
        background_color: '#f1ede1',
        display: 'standalone',             // opens full-screen like a native app
        start_url: '/',
        icons: [
          { src: 'app-icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
          { src: 'app-icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
