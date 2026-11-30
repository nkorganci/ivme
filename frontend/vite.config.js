import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

import { buildIndex, parseLesson } from './src/learn/content/parser.js';
import { UNITS } from './src/learn/content/units.js';

const lessonDirectory = resolve(fileURLToPath(new URL('./src/learn/content/dersler/', import.meta.url)));
const lessonIndexModule = 'virtual:ivme-lesson-index';

function lessonIndexPlugin() {
  return {
    name: 'ivme-lesson-index',
    resolveId(id) {
      if (id === lessonIndexModule) return '\0' + id;
    },
    load(id) {
      if (id !== '\0' + lessonIndexModule) return;
      this.addWatchFile(lessonDirectory);
      const lessons = [];
      const errors = [];
      for (const file of readdirSync(lessonDirectory).filter(file => file.endsWith('.ders'))) {
        const path = resolve(lessonDirectory, file);
        this.addWatchFile(path);
        try {
          lessons.push(parseLesson(readFileSync(path, 'utf8'), file.slice(0, -5)));
        } catch (error) {
          errors.push(`${file}: ${error.message}`);
        }
      }
      return `export const index = ${JSON.stringify(buildIndex(lessons, UNITS))};
export const errors = ${JSON.stringify(errors)};`;
    },
    handleHotUpdate({ file, server }) {
      if (!file.endsWith('.ders') || dirname(resolve(file)) !== lessonDirectory) return;
      const index = server.moduleGraph.getModuleById('\0' + lessonIndexModule);
      if (index) server.moduleGraph.invalidateModule(index);
      server.ws.send({ type: 'full-reload' });
      return [];
    },
  };
}

const previewPort = 1110;

const localApiTargetFile = fileURLToPath(new URL('../.codex/dev-api-target.txt', import.meta.url));
function localApiTarget() {
  if (process.env.IVME_API_TARGET) {
    if (!/^http:\/\/127\.0\.0\.1:\d{1,5}$/.test(process.env.IVME_API_TARGET))
      throw new Error('IVME_API_TARGET must be a loopback HTTP address.');
    return process.env.IVME_API_TARGET;
  }
  try {
    const target = readFileSync(localApiTargetFile, 'utf8').trim();
    if (/^http:\/\/127\.0\.0\.1:\d{1,5}$/.test(target)) return target;
  } catch { /* A normal development launch uses port 8081. */ }
  return 'http://127.0.0.1:8081';
}

// A local override allows an updated backend to run alongside an older development instance.
const api = {
  '/api': {
    target: localApiTarget(),
    configure: (proxy) => {
      proxy.on('proxyReq', (proxyReq, req) => {
        if (req.headers.host) {
          proxyReq.setHeader('X-Forwarded-Host', req.headers.host);
        }
      });
    },
  },
};

export default defineConfig({
  plugins: [react(), lessonIndexPlugin(), {
    name: 'local-api-target',
    configureServer(server) {
      const reload = (_event, path) => {
        if (resolve(path) === resolve(localApiTargetFile))
          server.restart().catch((error) => server.config.logger.error(error.message));
      };
      server.watcher.add(localApiTargetFile);
      server.watcher.on('all', reload);
      server.httpServer?.once('close', () => server.watcher.off('all', reload));
    },
  }],

  server: {
    // The same controlled vocabulary is consumed by the API and the teacher UI.
    fs: { allow: [fileURLToPath(new URL('.', import.meta.url)), fileURLToPath(new URL('../backend/src/main/resources/review-vocabulary.json', import.meta.url))] },
    host: '127.0.0.1',
    port: previewPort,
    strictPort: true,

    proxy: api,

    // Yerel geliştirmede açık sayfa kaynak değişince güncellensin.
    hmr: true,
  },

  preview: {
    host: '127.0.0.1',
    port: previewPort,
    strictPort: true,
    proxy: api,
    allowedHosts: ['net.ivme.dev'],
  },

  build: {
    outDir: 'dist',
  },
});
