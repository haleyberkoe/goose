import path from 'node:path';
import { defineConfig, mergeConfig, type Plugin } from 'vite';
import rendererConfig from '../vite.renderer.config.mts';

const desktopDir = path.resolve(import.meta.dirname, '..');

// Serve the playground page at "/" so http://localhost:5199 just works.
const playgroundAtRoot = (): Plugin => ({
  name: 'goose-playground-root',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      if (req.url === '/' || req.url?.startsWith('/?')) {
        req.url = '/playground/index.html' + req.url.slice(1);
      }
      next();
    });
  },
});

// The app normally reads English text from a compiled file that only updates
// when you run `pnpm i18n:extract`. Serving an empty file makes the app fall
// back to the `defaultMessage` written in each component, so editing text in
// a .tsx file shows up right away.
const liveEnglishText = (): Plugin => ({
  name: 'goose-playground-live-text',
  enforce: 'pre',
  load(id) {
    if (id.split('?')[0].endsWith('/src/i18n/compiled/en.json')) return '{}';
  },
});

export default mergeConfig(
  rendererConfig,
  defineConfig({
    root: desktopDir,
    plugins: [playgroundAtRoot(), liveEnglishText()],
    server: {
      proxy: {
        '/__playground': `http://127.0.0.1:${process.env.VITE_PLAYGROUND_CONTROL_PORT ?? 3290}`,
        '/__mesh': {
          target: 'http://127.0.0.1:9337',
          rewrite: (path) => path.replace(/^\/__mesh/, ''),
        },
      },
      port: 5199,
      strictPort: true,
      host: 'localhost',
    },
  })
);
