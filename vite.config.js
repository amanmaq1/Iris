import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The AI server runs on port 8787. During development Vite forwards /api calls to it,
// so the browser never sees your API key.
export default defineConfig({
  base: './', // relative paths, so the built site also works when published as a page
  plugins: [react()],
  optimizeDeps: { entries: ['index.html'] }, // only scan the app itself, not built copies like Iris.html
  server: {
    port: 5173,
    open: true,
    proxy: { '/api': 'http://localhost:8787' }
  },
  build: { chunkSizeWarningLimit: 2500 }
});
