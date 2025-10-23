// bulbazar-frontend/vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  build: {
    sourcemap: mode !== 'development',
    minify: mode === 'production' ? 'esbuild' : false
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      // ⬇️ point to index.js, not index.mjs
      '@bulbazar/libs': path.resolve(__dirname, '../bulbazar-libs/src'),
    },
    preserveSymlinks: true,
  },
  optimizeDeps: {
    exclude: ['@bulbazar/libs'], // treat as source, don’t prebundle
  },
  server: {
    fs: { allow: ['..'] },       // allow reading ../bulbazar-libs
    watch: { usePolling: true, interval: 200 }, // helps on Windows
  },
}))
