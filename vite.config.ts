import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'preview-static-route-metadata',
      configurePreviewServer(server) {
        server.middlewares.use((request, _response, next) => {
          const url = new URL(request.url ?? '/', 'http://localhost')
          if (/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*\/?$/.test(url.pathname)) {
            const file = url.pathname.replace(/\/$/, '') + '/index.html'
            if (existsSync(resolve(server.config.root, server.config.build.outDir, '.' + file)))
              request.url = file + url.search
          }
          next()
        })
      },
    },
  ],
})
