import react from '@vitejs/plugin-react';
import { contentSecurityPolicy } from 'util-styleguide/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  plugins: [react(), contentSecurityPolicy()],
  build: { modulePreload: { polyfill: false } },
});
