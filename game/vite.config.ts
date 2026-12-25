import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  base: './',
  publicDir: resolve(__dirname, '../assets'),
  // Only the opening imports this, and finding it late makes the dev server reload every open page.
  optimizeDeps: { include: ['three/examples/jsm/objects/Reflector.js'] },
  server: {
    fs: { allow: [resolve(__dirname, '..')] },
  },
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    copyPublicDir: true,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'three-core',
              test: /node_modules[\\/]three[\\/]build[\\/]three\.core\.js$/,
              priority: 20,
            },
            {
              name: 'three',
              test: /node_modules[\\/]three[\\/]/,
              priority: 10,
            },
            {
              name: 'campaign-data',
              test: /src[\\/]data[\\/]/,
              priority: 5,
            },
          ],
        },
      },
    },
  },
});
