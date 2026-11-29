import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import mkcert from 'vite-plugin-mkcert'
import fs from 'fs'
import path from 'path'

export default defineConfig(({ mode }) => {
  // Читаем .env.pages при --mode pages
  const env = loadEnv(mode, process.cwd(), '')

  // На GitHub Pages: /RepoName/, локально: /
  const base = env.VITE_BASE || '/'

  // Сертификаты, созданные командой mkcert (если они есть)
  const keyPath = path.resolve(process.cwd(), 'cert.key')
  const certPath = path.resolve(process.cwd(), 'cert.crt')

  const https =
    fs.existsSync(keyPath) && fs.existsSync(certPath)
      ? {
          key: fs.readFileSync(keyPath),
          cert: fs.readFileSync(certPath),
        }
      : undefined

  // Реверс-прокси: телефон -> Vite (Node.js) -> бэкенд ноутбука
  const proxy = {
    // Go-бэкенд
    '/api': {
      target: 'http://localhost:8080',
      changeOrigin: true,
    },

    // MinIO (фото и видео)
    '/media': {
      target: 'http://localhost:9000',
      changeOrigin: true,
    },
  }

  return {
    base,

    plugins: [
      react(),

      // Если своих сертификатов нет, плагин создаст их сам
      ...(https ? [] : [mkcert()]),

      VitePWA({
        registerType: 'autoUpdate',

        includeAssets: [
          'favicon.svg',
          'apple-touch-icon.png',
          'img/*.png',
          'default/*',
        ],

        // manifest и Service Worker работают и в режиме dev
        devOptions: {
          enabled: true,
        },

        manifest: {
          name: 'Interplanet travel',
          short_name: 'Interplanet',
          description: 'Расчёт энергии межпланетных перелётов',
          lang: 'ru',
          start_url: base,
          scope: base,
          display: 'standalone',
          background_color: '#000000',
          theme_color: '#6200ea',
          orientation: 'portrait-primary',
          icons: [
            {
              src: 'logo192.png',
              type: 'image/png',
              sizes: '192x192',
            },
            {
              src: 'logo512.png',
              type: 'image/png',
              sizes: '512x512',
            },
            {
              src: 'logo512-maskable.png',
              type: 'image/png',
              sizes: '512x512',
              purpose: 'maskable',
            },
          ],
        },

        workbox: {
          // Кешируем в том числе видео по умолчанию (4 МБ)
          globPatterns: ['**/*.{js,css,html,ico,png,svg,mp4}'],
          maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,

          // Запросы к API и медиа не подменяем страницей index.html
          navigateFallbackDenylist: [/\/api\//, /\/media\//],
        },
      }),
    ],

    server: {
      port: 3000,
      host: true,
      strictPort: true,
      https,
      proxy,
    },

    preview: {
      host: true,
      https,
      proxy,
    },
  }
})
