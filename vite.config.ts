import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative paths, because GitHub Pages serves the app from /kinh-dich/.
  base: './',
  plugins: [react()],
})
