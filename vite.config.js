import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  base: './',
  server: {
    port: 5173,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src/renderer'),
      '@components': path.resolve(__dirname, './src/renderer/components'),
      '@pages': path.resolve(__dirname, './src/renderer/pages'),
      '@store': path.resolve(__dirname, './src/renderer/store'),
      '@utils': path.resolve(__dirname, './src/renderer/utils'),
      '@assets': path.resolve(__dirname, './src/renderer/assets'),
    },
  },
  build: {
    outDir: 'build',
    emptyOutDir: true,
  },
});
