import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  // Shown in Settings, to tell which version a phone is running.
  define: { __BUILT_AT__: JSON.stringify(new Date().toISOString()) },
  plugins: [
    react(),
    tailwindcss(),
    // Makes the built game installable and playable offline.
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false, // Done in main.tsx
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png}', '**/nunito-latin-wght*.woff2'] },
      manifest: {
        name: 'Wordle',
        short_name: 'Wordle',
        display: 'standalone',
        background_color: '#14232b',
        theme_color: '#14232b',
        icons: [
          { src: 'icon.png', sizes: '180x180', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
