import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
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
