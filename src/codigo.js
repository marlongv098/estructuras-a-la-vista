/** Quita el paquete, los imports y los comentarios Javadoc para mostrar solo la clase. */
export function limpiarJava(fuente) {
  return fuente
    .replace(/^[ \t]*\/\*\*[\s\S]*?\*\/\n/gm, '')
    .replace(/^(package|import) .*\n/gm, '')
    .trim();
}

/** Líneas de una o varias clases, una debajo de otra. */
export const unirClases = (fuentes) => fuentes.map(limpiarJava).join('\n\n').split('\n');

/** Rango [inicio, fin] de líneas de un método, según su sangría. Acepta «Clase.metodo». */
export function rangoMetodo(lineas, metodo) {
  const [nombre, clase] = metodo.split('.').reverse();
  const desde = clase ? lineas.findIndex((l) => l.startsWith(`public class ${clase}`)) : 0;
  const inicio = lineas.findIndex((l, i) => i >= desde && new RegExp(`^\\s*(public|private) .*\\b${nombre}\\(.*\\{$`).test(l));
  if (inicio < 0) throw new Error(`No existe el método ${metodo}`);
  const sangria = lineas[inicio].match(/^\s*/)[0];
  return [inicio, lineas.indexOf(`${sangria}}`, inicio)];
}

export function extraerMetodo(lineas, metodo) {
  const [a, b] = rangoMetodo(lineas, metodo);
  return sinSangria(lineas.slice(a, b + 1));
}

export function sinSangria(lineas) {
  const n = Math.min(...lineas.filter((l) => l.trim()).map((l) => l.search(/\S/)));
  return lineas.map((l) => l.slice(n));
}

/**
 * Índices de las líneas que contienen un fragmento. «metodo> texto» busca solo
 * dentro de ese método, para líneas que se repiten en la clase. Un número es
 * directamente el índice de la línea.
 */
export function buscarLineas(lineas, fragmento) {
  if (typeof fragmento === 'number') return [fragmento];
  const [, metodo, texto] = fragmento.match(/^(?:([\w.]+)> )?(.*)$/);
  const [a, b] = metodo ? rangoMetodo(lineas, metodo) : [0, lineas.length - 1];
  return lineas.flatMap((l, i) => (i >= a && i <= b && l.trim().replace(/^(public|private) /, '') === texto.replace(/^(public|private) /, '') ? [i] : []));
}

const escapar = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const PALABRAS = /("[^"]*"|“[^”]*”)|(@\w+)|\b(public|private|final|class|interface|record|implements|int|void|boolean|new|return|throw|if|else|while|for|static|this|null|true|false|si|no|mientras|error|devolver|terminar|falso|verdadero|nada)\b/g;

export const colorear = (linea, palabras = PALABRAS) => {
  let salida = '';
  let desde = 0;
  for (const m of linea.matchAll(palabras)) {
    salida += escapar(linea.slice(desde, m.index));
    salida += `<span class="${m[1] ? 'cad' : m[2] ? 'nota-codigo' : 'pal'}">${escapar(m[0])}</span>`;
    desde = m.index + m[0].length;
  }
  return salida + escapar(linea.slice(desde));
};

const PALABRAS_COQ = /("[^"]*")|(\(\*.*?\*\))|\b(Theorem|Definition|Fixpoint|Proof|Qed|Admitted|Require|Import|forall|exists|match|with|end|fun|Prop|nat|bool)\b/g;
export const colorearCoq = (linea) => colorear(linea, PALABRAS_COQ);
