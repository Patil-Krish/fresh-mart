import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { cloudflare } from '@cloudflare/vite-plugin';

// https://vite.dev/config/
export default defineConfig(() => {
  const isPages = process.env.GITHUB_PAGES === 'true';
  return {
    base: process.env.VITE_BASE_PATH || '/',
    plugins: isPages
      ? [react()]
      : [
          react(),
          cloudflare({ viteEnvironment: { name: 'worker' } }),
        ],
    environments: isPages
      ? undefined
      : {
          worker: {
            build: {
              sourcemap: true,
            },
          },
        },
  };
});
