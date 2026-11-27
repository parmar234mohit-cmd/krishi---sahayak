import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { createRequire } from 'module'

const require = createRequire(import.meta.url)

// https://vitejs.dev/config/
export default defineConfig(({ command }) => {
  const plugins = [react()]

  // Only load the mandi proxy middleware during development (not during build)
  if (command === 'serve') {
    try {
      const { mandiProxyMiddleware } = require('./server/mandiProxy.cjs')
      plugins.push({
        name: 'mandi-api-proxy',
        configureServer(server) {
          server.middlewares.use(mandiProxyMiddleware)
        }
      })
    } catch (e) {
      console.warn('[vite.config] Could not load mandi proxy:', e.message)
    }
  }

  return {
    plugins,
    server: {
      port: 5173,
      strictPort: true,
      host: true
    }
  }
})
