import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  use: {
    baseURL: 'http://localhost:5173',
    channel: 'chrome',
  },
  webServer: [
    {
      command: 'uv run uvicorn backend.app.main:app --port 8000',
      port: 8000,
      reuseExistingServer: !process.env.CI,
      env: { DATABASE_URL: 'data/test-e2e.db' },
    },
    {
      command: 'npm run dev --workspace=frontend',
      port: 5173,
      reuseExistingServer: !process.env.CI,
    },
  ],
})
