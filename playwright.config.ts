import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  use: {
    baseURL: 'http://127.0.0.1:5174',
  },
  webServer: {
    command: 'npm run dev -- --port 5174 --strictPort --bypass-lock',
    url: 'http://127.0.0.1:5174',
    reuseExistingServer: false,
    env: {
      VITE_API_URL: 'http://localhost:8080',
      VITE_SUPABASE_URL: 'http://localhost:54321',
      VITE_SUPABASE_ANON_KEY: 'e2e-anon-key',
    },
  },
})
