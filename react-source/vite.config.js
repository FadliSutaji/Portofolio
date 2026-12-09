import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react(), { name: 'build-about', apply: 'build', async closeBundle() { const {buildAbout} = await import('./build-about.mjs'); await buildAbout(); } }],
  base: './',
  build: {
    outDir: '../',
    emptyOutDir: false,
    assetsDir: 'assets'
  }
});
