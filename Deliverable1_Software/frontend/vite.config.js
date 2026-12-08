import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// `npm run build` writes straight into the Spring Boot static folder, so the
// backend serves the UI at http://localhost:8080 with no extra setup.
// `npm run dev` runs the UI on :5173 and proxies server calls to :8080.
const backend = 'http://localhost:8080'

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: '../backend/src/main/resources/static',
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    proxy: {
      '/api': backend,
      '/oauth2': backend,
      '/login': backend,
      '/logout': backend,
    },
  },
})
