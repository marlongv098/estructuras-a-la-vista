import katex from 'katex';
import { colorear } from '../codigo.js';

const escapar = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const formula = (tex, bloque = false) => katex.renderToString(tex, { displayMode: bloque, throwOnError: true, strict: false });

/**
 * Texto del anexo a HTML. Las fórmulas van en LaTeX entre $…$ (o $$…$$, en su
 * propia línea), el código entre ~…~ (una ~ dentro
 * del código es \~), la negrilla entre **…** y los enlaces
 * como [texto](#direccion) o [texto](https://…). La puntuación que sigue a una fórmula se compone con
 * ella: así no queda sola al comienzo de un renglón.
 */
export const aHtml = (texto) => texto.replace(/(^|\s)([a-h]\)) /g, '$1$2\u00a0').split(/(\$\$[^$]+\$\$|\$[^$]+\$[.,;:?)]*|~(?:\\~|[^~])+~)/).map((t) => {
  if (t.startsWith('$$')) return formula(t.slice(2, -2), true);
  if (t.length > 1 && t.startsWith('$')) {
    const fin = t.lastIndexOf('$');
    return formula(t.slice(1, fin) + (fin < t.length - 1 ? `\\text{${t.slice(fin + 1)}}` : ''));
  }
  if (t.length > 1 && t.startsWith('~')) return `<code>${colorear(t.slice(1, -1).replaceAll('\\~', '~'))}</code>`;
  return escapar(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\[([^\]]+)\]\((#[\w-]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\[([^\]]+)\]\((https:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>');
}).join('');
