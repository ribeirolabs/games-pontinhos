import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative, so the build works under /games-pontinhos/ and on a custom domain.
  base: './',
  plugins: [react()],
  // Its own port: other local Vite apps listen on [::1]:5173, which `--host` (0.0.0.0) doesn't see as taken.
  server: { port: 5180 },
})
