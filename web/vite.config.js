import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Relative base so the built app can be served from a repo subpath
  // (e.g. GitHub Pages) without rewriting asset URLs.
  base: './',
  server: {
    host: '127.0.0.1',
    port: 5173,
  },
})
