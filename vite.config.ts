import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative, so the build works under /games-pontinhos/ and on a custom domain.
  base: './',
  plugins: [react()],
})
