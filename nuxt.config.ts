import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'

const apiErrorHandler = fileURLToPath(new URL('./server/error-handler.ts', import.meta.url))

export default defineNuxtConfig({
  modules: ['shadcn-nuxt'],
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/css/main.css', 'vue-sonner/style.css'],
  vite: {
    plugins: [tailwindcss()],
  },
  routeRules: {
    '/admin/**': { ssr: false },
  },
  shadcn: {
    prefix: '',
    componentDir: '@/components/ui',
  },
  runtimeConfig: {
    databaseUrl: '',
    jwtAccessSecret: '',
    jwtRefreshSecret: '',
    jwtAccessMaxAgeMinutes: 15,
    jwtRefreshMaxAgeDays: 7,
    trustProxy: false,
  },
  hooks: {
    // Dipasang lewat hook supaya error handler bawaan Nuxt tetap ada untuk halaman.
    'nitro:init'(nitro) {
      nitro.options.errorHandler = [apiErrorHandler, nitro.options.errorHandler].flat()
    },
  },
})
