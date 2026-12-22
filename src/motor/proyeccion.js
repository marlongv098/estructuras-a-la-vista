// Proyección isométrica: convierte un punto (x, y, z) del mundo en un punto
// de la pantalla. x avanza hacia abajo a la derecha, y hacia abajo a la
// izquierda, z hacia arriba.
const ANGULO = Math.atan(1 / 2); // dos pasos a la derecha por cada uno hacia abajo
export const COS = Math.cos(ANGULO);
export const SEN = Math.sin(ANGULO);

export const proyectar = (x, y, z = 0) => [(x - y) * COS, (x + y) * SEN - z];

const r = (n) => Math.round(n * 100) / 100;
const camino = (puntos) => `M${puntos.map(([a, b]) => `${r(a)} ${r(b)}`).join('L')}Z`;

/** Las tres caras visibles de una caja con una esquina en el origen. */
export function caja(ancho, fondo, alto) {
  const p = proyectar;
  return {
    arriba: camino([p(0, 0, alto), p(ancho, 0, alto), p(ancho, fondo, alto), p(0, fondo, alto)]),
    izquierda: camino([p(0, fondo, alto), p(ancho, fondo, alto), p(ancho, fondo, 0), p(0, fondo, 0)]),
    derecha: camino([p(ancho, fondo, alto), p(ancho, 0, alto), p(ancho, 0, 0), p(ancho, fondo, 0)]),
  };
}

/** Matriz SVG que acuesta un texto sobre la cara izquierda, centrado en (x, y, z). */
export function sobreCaraIzquierda(x, y, z) {
  const [a, b] = proyectar(x, y, z);
  return `matrix(${r(COS)} ${r(SEN)} 0 1 ${r(a)} ${r(b)})`;
}
