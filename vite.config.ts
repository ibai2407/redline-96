import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => ({
  base: './',
  build: { rollupOptions: { input: 'play.html' } },
  plugins: [
    ...(mode === 'preview'
      ? [
          {
            name: 'redline-preview-isolation',
            transform(code: string, id: string) {
              if (!/[/\\]src[/\\].*\.[tj]s$/.test(id)) return
              return code
                .replaceAll('redline96.', 'redline96.preview.')
                .replaceAll('r96.dyno.', 'r96.preview.dyno.')
            },
          },
        ]
      : []),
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
}))
