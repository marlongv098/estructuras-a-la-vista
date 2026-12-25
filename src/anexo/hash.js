/** hashCode() de un String de Java. */
export const hashCode = (texto) => [...texto].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 0);

/** Orden en que un HashSet de 16 casillas recorre sus datos. Vale hasta 12 elementos: después Java lo agranda. */
export function ordenHashSet(datos) {
  const casilla = (x) => { const h = hashCode(x); return (h ^ (h >>> 16)) & 15; };
  return [...datos].map((x, i) => [casilla(x), i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]);
}

export const FRUTAS = ['Pera', 'Mango', 'Uva', 'Fresa', 'Coco', 'Lulo', 'Mora', 'Kiwi'];
