import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development the client (5173) forwards /api calls to the Express server (5000),
// so no CORS setup or secret keys are ever needed in the browser.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:5000', changeOrigin: true },
    },
  },
});
