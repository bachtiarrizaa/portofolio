/// <reference types="node" />
import { defineConfig } from 'drizzle-kit'

process.loadEnvFile('.env')

export default defineConfig({
  dialect: 'postgresql',
  schema: './server/db/schema/*.ts',
  out: './server/db/migrations',
  dbCredentials: {
    url: process.env.NUXT_DATABASE_URL!,
  },
})
