import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { crx } from '@crxjs/vite-plugin';
import { viteStaticCopy } from 'vite-plugin-static-copy';
import manifest from './manifest.json' with { type: 'json' };

export default defineConfig({
  plugins: [
    vue(),
    viteStaticCopy({
      targets: [
        {
          src: 'src/content/content.css',
          dest: 'src/content',
        },
      ],
    }),
    crx({ manifest }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    rollupOptions: {
      input: {
        history: fileURLToPath(new URL('./src/pages/history/index.html', import.meta.url)),
        statistics: fileURLToPath(new URL('./src/pages/statistics/index.html', import.meta.url)),
        onboarding: fileURLToPath(new URL('./src/pages/onboarding/index.html', import.meta.url)),
      },
      output: {
        manualChunks: {
          'chart-js': ['chart.js'],
          'vue-vendor': ['vue', 'vue-router'],
        },
      },
    },
  },
});