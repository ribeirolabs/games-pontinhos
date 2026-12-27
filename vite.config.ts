import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative, so the build works under /games-pontinhos/ and on a custom domain.
  base: './',
  plugins: [react()],
  // Its own port: other local Vite apps listen on [::1]:5173, which `--host` (0.0.0.0) doesn't see as taken.
  // Online rooms come from `npm run dev:server`.
  server: { port: 5180, proxy: { '/api': { target: 'http://127.0.0.1:8787', ws: true } } },
})
