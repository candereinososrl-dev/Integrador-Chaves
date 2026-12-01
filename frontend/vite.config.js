import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

// URL del backend al que se redirigen las peticiones /api durante el desarrollo
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3000';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    // En desarrollo, Vite reenvía /api al backend (evita problemas de CORS)
    proxy: {
      '/api': { target: BACKEND_URL, changeOrigin: true },
    },
  },
});
