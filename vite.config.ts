import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Relative addresses, so the built site works in any folder of any host.
  base: './',
  plugins: [react()],
});
