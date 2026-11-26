import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// Separate vitest config — keeps test settings isolated from the
// vite.config.ts function form (base/proxy are irrelevant in tests).
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
})