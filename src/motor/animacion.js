export const suave = (t) => t * t * (3 - 2 * t);
export const mezclar = (a, b, t) => a + (b - a) * t;

/**
 * Posición a lo largo de una ruta de puntos {x, y, z, o}, con t entre 0 y 1.
 * Cada tramo dura en proporción a su longitud.
 */
export function enRuta(ruta, t) {
  if (t >= 1 || ruta.length === 1) return { ...ruta.at(-1) };
  const largos = ruta.slice(1).map((b, i) => {
    const a = ruta[i];
    return Math.max(1, Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z));
  });
  let resto = suave(Math.max(0, t)) * largos.reduce((s, l) => s + l, 0);
  let i = 0;
  while (i < largos.length - 1 && resto > largos[i]) resto -= largos[i++];
  const [a, b, k] = [ruta[i], ruta[i + 1], Math.min(1, resto / largos[i])];
  return Object.fromEntries(['x', 'y', 'z', 'o'].map((c) => [c, mezclar(a[c], b[c], k)]));
}

/** Llama a cuadro(ms) en cada fotograma hasta cumplir la duración. Devuelve cómo cancelar. */
export function reproducir(duracion, cuadro) {
  let id;
  const inicio = performance.now();
  const paso = (ahora) => {
    const ms = Math.min(duracion, ahora - inicio);
    cuadro(ms);
    if (ms < duracion) id = requestAnimationFrame(paso);
  };
  id = requestAnimationFrame(paso);
  return () => cancelAnimationFrame(id);
}
