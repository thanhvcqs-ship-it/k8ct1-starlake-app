import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// On GitHub Actions the site is served from /<repo>/ (GitHub Pages project site).
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/k8ct1-starlake-app/' : '/',
  plugins: [react(), tailwindcss()],
})
