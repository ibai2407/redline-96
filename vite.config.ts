import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'

export default defineConfig(({ mode }) => ({
  base: './',
  resolve: {
    alias: mode === 'android' ? [
      { find: /^\.\/app$/, replacement: fileURLToPath(new URL('./src/androidApp.ts', import.meta.url)) },
    ] : [],
  },
  build: { rollupOptions: { input: 'play.html' } },
  plugins: [
    ...(mode === 'preview' || mode === 'android'
      ? [
          {
            name: 'redline-channel-isolation',
            transform(code: string, id: string) {
              if (!/[/\\]src[/\\].*\.[tj]s$/.test(id)) return
              return code
                .replaceAll('redline96.', `redline96.${mode}.`)
                .replaceAll('r96.dyno.', `r96.${mode}.dyno.`)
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
