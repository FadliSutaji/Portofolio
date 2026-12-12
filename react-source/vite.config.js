import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import {fileURLToPath} from 'node:url';

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: '../',
    emptyOutDir: false,
    assetsDir: 'assets',
    rolldownOptions:{
      input:{
        home:fileURLToPath(new URL('./index.html',import.meta.url)),
        about:fileURLToPath(new URL('./about/index.html',import.meta.url))
      }
    }
  }
});
