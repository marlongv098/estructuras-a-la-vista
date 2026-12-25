import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/** KaTeX trae cada fuente en tres formatos. Los navegadores actuales solo usan woff2. */
const soloWoff2 = {
  name: 'katex-solo-woff2',
  enforce: 'pre',
  transform: (codigo, id) => (id.includes('katex') && id.includes('.css')
    ? codigo.replace(/(url\([^)]+\.woff2\) format\("woff2"\)),url[^;}]*/g, '$1') : null),
};

// base relativa: el sitio funciona en cualquier repositorio de GitHub Pages
// sin escribir aquí su nombre.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [soloWoff2, react()],
  build: mode === 'vista'
    ? { outDir: 'dist-vista', assetsInlineLimit: 10_000_000, modulePreload: false, cssCodeSplit: false, rolldownOptions: { output: { codeSplitting: false } } }
    : {},
}));
