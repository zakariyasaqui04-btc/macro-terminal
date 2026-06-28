import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Il frontend chiama /api e /ws come path relativi: Vite fa da proxy verso il backend
// (porta 4000). Cosi' in dev non servono URL hardcoded e niente problemi di CORS.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:4000', changeOrigin: true },
      '/ws': { target: 'ws://localhost:4000', ws: true },
    },
  },
});
