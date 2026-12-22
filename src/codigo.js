/** Quita el paquete, los imports y los comentarios Javadoc para mostrar solo la clase. */
export function limpiarJava(fuente) {
  return fuente
    .replace(/\/\*\*[\s\S]*?\*\/\n/g, '')
    .replace(/^(package|import) .*\n/gm, '')
    .trim();
}

const escapar = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const PALABRAS = /("[^"]*"|“[^”]*”)|(@\w+)|\b(public|private|final|class|implements|int|void|boolean|new|return|throw|if|si|error|devolver|nada)\b/g;

const colorear = (linea) => {
  let salida = '';
  let desde = 0;
  for (const m of linea.matchAll(PALABRAS)) {
    salida += escapar(linea.slice(desde, m.index));
    salida += `<span class="${m[1] ? 'cad' : m[2] ? 'nota' : 'pal'}">${escapar(m[0])}</span>`;
    desde = m.index + m[0].length;
  }
  return salida + escapar(linea.slice(desde));
};

export const pintarCodigo = (lineas, marcada) => lineas
  .map((l, i) => `<li${marcada(l, i) ? ' class="marcada"' : ''}><code>${colorear(l) || ' '}</code></li>`).join('');
