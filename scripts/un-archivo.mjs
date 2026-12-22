// Une dist-vista en un solo HTML para compartir una vista previa.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const dir = new URL('../dist-vista/', import.meta.url);
const lee = (n) => readFileSync(new URL(n, dir), 'utf8');
const archivos = readdirSync(new URL('assets/', dir));
const css = lee(`assets/${archivos.find((a) => a.endsWith('.css'))}`);
const js = lee(`assets/${archivos.find((a) => a.endsWith('.js'))}`).replaceAll('</script', '<\\/script');
const html = lee('index.html')
  .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`)
  .replace(/<script type="module"[^>]*><\/script>/, '')
  .replace('</body>', () => `<script type="module">${js}</script>\n</body>`);
writeFileSync(new URL('vista.html', dir), html);
