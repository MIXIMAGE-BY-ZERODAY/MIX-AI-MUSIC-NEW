import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig(() => {
    const explicitBase = process.env.VITE_BASE_PATH;
    const pagesUrl = process.env.CI_PAGES_URL;
    const base = explicitBase
      ? explicitBase.replace(/\/?$/, '/')
      : pagesUrl
        ? new URL(pagesUrl).pathname.replace(/\/?$/, '/')
        : '/';
    return {
      base,
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react(), tailwindcss()],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
