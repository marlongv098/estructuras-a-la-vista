import { juzgar } from '../practicas/memoria.js';

/** Código que resulta de las decisiones del estudiante (o de la solución). */
export function armar(p, r) {
  if (p.tipo === 'completar') return p.codigo.map((l) => l.replace(/⟦(\d)⟧/g, (_, i) => p.huecos[i][r[i]]));
  if (p.tipo === 'ordenar') return [...p.antes, ...r.map((i) => p.lineas[i]), ...p.despues];
  if (p.tipo === 'error') {
    const desde = p.quitar ?? p.linea;
    return r === p.linea ? [...p.codigo.slice(0, desde), ...p.arreglo, ...p.codigo.slice(p.linea + 1)] : p.codigo;
  }
  throw new Error(p.tipo);
}

/** Orden de salida cuando se retira uno de cada `salto` en una ronda. */
export function salidas(lista, salto) {
  const ronda = [...lista];
  const orden = [];
  let i = 0;
  while (ronda.length > 1) {
    i = (i + salto - 1) % ronda.length;
    orden.push(ronda.splice(i, 1)[0]);
  }
  return orden;
}

const listar = (datos) => (datos.length ? datos.join(', ') : 'vacía');

/** Explica con hechos qué pasó al ejecutar: no solo si está bien. */
export function explicar(r) {
  const { caso } = r;
  const args = Object.entries(caso.args ?? {}).filter(([k]) => k !== 'dato').map(([k, v]) => ` y ${k} = ${v}`).join('');
  const con = caso.lista.length ? `Con la lista ${listar(caso.lista)}${args}` : 'Con la lista vacía';
  if (r.fallo?.tipo === 'infinito') return `${con}, el ciclo no termina nunca.`;
  if (r.fallo?.tipo === 'nulo') return `${con} hay NullPointerException: ${r.fallo.message}.`;
  if (r.fallo) return `No compila: ${r.fallo.message}.`;
  if (caso.queda && JSON.stringify(r.ida) !== JSON.stringify(caso.queda)) return `${con}, el resultado es ${listar(r.ida)}. Debería ser ${listar(caso.queda)}.`;
  if (r.vuelta && r.vuelta.join() !== [...r.ida].reverse().join()) return `${con}, de ida se lee ${listar(r.ida)}, pero de vuelta se lee ${listar(r.vuelta)}.`;
  return `${con}, devuelve ${r.devuelve ?? 'null'}. Debería devolver ${caso.devuelve}.`;
}

export const revisar = (p, r) => juzgar(armar(p, r), p.casos);
