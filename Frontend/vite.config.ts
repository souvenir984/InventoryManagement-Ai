import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// API_URL is available via import.meta.env.VITE_API_URL in your app
// Defaults to http://localhost:8000/api

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
