import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 650,
    rollupOptions: {
      output: {
        // Heavy libs get their own long-cacheable chunks; three.js is also
        // lazy-imported so it never blocks first paint.
        manualChunks: {
          three: ['three'],
          motion: ['framer-motion', 'gsap', 'lenis'],
          charts: ['recharts'],
          react: ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:6001',
        changeOrigin: true,
        secure: false,
        ws: true
      }
    }
  }
});
