import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: { rollupOptions: { input: 'play.html' } },
  plugins: [
    {
      name: 'redline-entry',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          if (req.url === '/' || req.url === '/index.html') req.url = '/play.html'
          next()
        })
      },
    },
  ],
})
