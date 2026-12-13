import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // The browser calls /api on the same origin; Vite forwards it to Express
    proxy: { '/api': process.env.API_PROXY || 'http://localhost:5000' },
  },
})
