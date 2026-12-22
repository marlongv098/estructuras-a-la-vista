import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base relativa: el sitio funciona en cualquier repositorio de GitHub Pages
// sin escribir aquí su nombre.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react()],
  build: mode === 'vista'
    ? { outDir: 'dist-vista', assetsInlineLimit: 10_000_000, modulePreload: false }
    : {},
}));
