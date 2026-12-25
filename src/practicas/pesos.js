import { comoDistancia, LEJOS, LUGAR, MINUTOS, mismaArista, SENDEROS, tablaDistancias, UNA_VIA, V } from '../escenas/grafo.js';
import { donde, fichasDe, practicaRecorrido } from './grafos.js';
import { crearMonticulo } from '../motor/mini-java.js';
import { crearDistancias } from './memoria-grafo.js';
import { crearObjeto } from './memoria-tabla.js';

/** Los minutos de cada arista de una lista que usa los mismos senderos. */
export const minutosDe = (aristas) => aristas.map((x) => MINUTOS[SENDEROS.findIndex((y) => mismaArista(x, y))]);
const extremos = (x) => [x.desde(), x.hacia()];
const nombrar = (x) => `${x.desde()}–${x.hacia()} · ${x.peso()}`;
const campus = { pesos: MINUTOS };

/** En el orden en que van a salir, que es el de poll() aunque haya empates. */
function enTurno(cola) {
  const copia = crearMonticulo(false, [...cola.datos]);
  return Array.from({ length: cola.size() }, () => copia.poll());
}

const seguido = (camino) => camino.slice(1).map((v, i) => [camino[i], v]);
const verDijkstra = (o, { cola, camino, nueva }) => {
  const { distancia, anterior, listo } = o.campos;
  // Antes de los Arrays.fill todo está en cero y todavía no significa nada.
  const llegados = anterior.includes(-1) ? donde(distancia, (d) => d < LEJOS) : [];
  return {
    compania: 'prioridad',
    pila: [],
    candidatos: cola ? enTurno(cola).map((x) => `${LUGAR[x.vertice()]} ${x.total()}`) : [],
    arreglos: { distancia: distancia.map(comoDistancia), anterior: [...anterior] },
    visto: donde(listo, Boolean),
    fichas: llegados.length ? fichasDe(distancia, (d) => d < LEJOS) : {},
    arbol: llegados.filter((v) => anterior[v] >= 0).map((v) => [anterior[v], v]),
    vars: nueva === undefined ? {} : { nueva },
    ...(camino ? { salida: [...camino.datos], activo: [...camino.datos], via: seguido(camino.datos) } : {}),
  };
};
export const practicaDijkstra = (java) => practicaRecorrido(java, {
  titulo: 'El camino más rápido',
  intro: 'La ficha es <code>distancia</code>, en minutos. Antes de cada <code>poll()</code>, predice qué edificio sale y si mejora a algún vecino.',
  casos: {
    'Desde Portería': { ...campus, clase: 'Dijkstra', metodo: 'calcular', args: [0], ver: verDijkstra },
    'Desde Coliseo': { ...campus, clase: 'Dijkstra', metodo: 'calcular', args: [6], ver: verDijkstra },
    'Con un solo sentido': { pesos: minutosDe(UNA_VIA), aristas: UNA_VIA, dirigido: true, clase: 'Dijkstra', metodo: 'calcular', args: [1], ver: verDijkstra },
    'Camino a Laboratorio': { ...campus, clase: 'Dijkstra', metodo: 'camino', args: [4], antes: ['calcular', [0]], ver: verDijkstra },
  },
});

const verPrim = (o, { x }) => {
  const { visitado, cola, arbol, total } = o.campos;
  const dentro = arbol.datos.map(extremos);
  const enArbol = (y) => dentro.some((z) => mismaArista(y, z));
  return {
    compania: 'prioridad',
    pila: [],
    candidatos: enTurno(cola).map(nombrar),
    arreglos: { visitado: [...visitado] },
    visto: donde(visitado, Boolean),
    fichas: Object.fromEntries(donde(visitado, Boolean).map((v) => [v, '✓'])),
    arbol: dentro,
    // Une dos edificios que ya están en el árbol: aunque siga en la cola, no va a entrar.
    descartadas: SENDEROS.filter((y) => y.every((v) => visitado[v]) && !enArbol(y)),
    vars: { total, ...(x ? { x: nombrar(x) } : {}) },
    ...(x ? { via: [extremos(x)] } : {}),
  };
};
export const practicaPrim = (java) => practicaRecorrido(java, {
  titulo: 'Haz crecer la red',
  intro: 'Predice qué sendero sale de la cola y si entra al árbol. Después empieza en otro edificio: ¿cambia el total?',
  casos: Object.fromEntries([0, 3, 6].map((v) => [`Desde ${LUGAR[v]}`, { ...campus, clase: 'Prim', metodo: 'construir', args: [v], ver: verPrim }])),
});

/** Raíz de cada vértice según el arreglo padre. */
export const raices = (padre) => padre.map((_, v) => { let r = v; while (padre[r] !== r) r = padre[r]; return r; });
export function practicaKruskal(java) {
  let partes;
  const UnionFind = (n) => {
    partes = crearObjeto(java, 'UnionFind', { padre: Array.from({ length: n }, (_, v) => v), tamano: Array(n).fill(1) });
    return { nombre: 'partes', unir: (a, b) => partes.llamar('unir', [a, b]) };
  };
  const ver = (o, { aristas, x, unio, partes: creadas }, fin) => {
    const { arbol, total } = o.campos;
    const dentro = arbol.datos.map(extremos);
    const lista = aristas?.datos ?? [];
    const va = x ? lista.indexOf(x) : 0;
    const revisadas = (fin ? SENDEROS : lista.slice(0, va + (unio === false ? 1 : 0)).map(extremos));
    const { padre, tamano } = creadas || fin ? partes.campos : { padre: Array(V).fill(0), tamano: Array(V).fill(0) };
    return {
      compania: 'aristas',
      pila: [],
      candidatos: lista.slice(va).map(nombrar),
      arreglos: { padre: [...padre], tamano: [...tamano] },
      fichas: creadas || fin ? { ...raices(padre) } : {},
      visto: [...new Set(dentro.flat())],
      arbol: dentro,
      descartadas: revisadas.filter((y) => !dentro.some((z) => mismaArista(y, z))),
      cambio: x ? `${x.nombre} ${unio}` : '',
      vars: { total, ...(x ? { x: nombrar(x) } : {}), ...(unio === undefined ? {} : { unio }) },
      ...(x ? { via: [extremos(x)], activo: extremos(x) } : {}),
    };
  };
  const caso = (mas) => ({ ...campus, clase: 'Kruskal', metodo: 'construir', clases: { UnionFind }, ver, ...mas });
  return practicaRecorrido(java, {
    titulo: 'De menor a mayor',
    intro: 'La ficha es la raíz de cada grupo. Antes de cada <code>unir</code>, compara las fichas de los dos extremos y predice si el sendero entra.',
    casos: {
      'Los minutos del plano': caso(),
      'Con otros minutos': caso({ pesos: MINUTOS.map((m) => 10 - m) }),
      'Todos iguales': caso({ pesos: MINUTOS.map(() => 5) }),
    },
  });
}

/** Camino que guarda la matriz `siguiente`. En mitad de una vuelta de k puede estar incompleto. */
export function seguir(siguiente, i, j) {
  const r = [i];
  while (r.at(-1) !== j) {
    const v = siguiente[r.at(-1)][j];
    if (v < 0) return [];
    r.push(v);
  }
  return r;
}
const verFloyd = (o, { k, i, j, porK, origen, destino, camino }) => {
  const { distancia, siguiente } = o.campos;
  const [a, b] = camino ? [origen, destino] : [i, j];
  const punteros = Object.fromEntries(Object.entries({ k, i, j }).filter(([, v]) => v < V));
  // La fila y la columna de k no cambian en su vuelta: por ahí sí se puede seguir el camino.
  const tramos = camino ? [] : [[i, k], [k, j]].map(([x, y]) => (x < V && y < V ? seguir(siguiente, x, y) : []));
  const recorrido = camino ? [...camino.datos] : tramos.every((t) => t.length) ? [...tramos[0], ...tramos[1].slice(1)] : [];
  return {
    compania: 'plano',
    pila: [],
    arbol: [],
    fichas: {},
    tabla: tablaDistancias(distancia, { k, on: a < V && b < V ? [[a, b]] : [] }),
    via: seguido(recorrido),
    cambio: distancia.flat().join(),
    ...(camino ? { salida: recorrido, activo: recorrido } : { punteros, ...(k < V ? { activo: k } : {}) }),
    vars: { ...(k < V ? { k } : {}), ...(porK === undefined ? {} : { porK: comoDistancia(porK) }) },
  };
};
const floyd = (aristas, dirigido, mas) => ({
  clase: 'FloydWarshall', metodo: 'calcular', aristas, dirigido, pesos: minutosDe(aristas), campos: () => crearDistancias(aristas, minutosDe(aristas), dirigido), ver: verFloyd, ...mas,
});
export const practicaFloyd = (java) => practicaRecorrido(java, {
  titulo: 'Un edificio intermedio a la vez',
  intro: 'La fila y la columna de <code>k</code> están resaltadas. Predice qué parejas mejoran al permitir pasar por ese edificio. Lo resaltado en el campus es el camino de <code>i</code> a <code>j</code> que pasa por <code>k</code>, si existe.',
  ronda: { variable: 'k', texto: 'Ir al siguiente k' },
  casos: {
    'Campus': floyd(SENDEROS, false),
    'Un solo sentido': floyd(UNA_VIA, true),
    'Camino de 1 a 4': floyd(SENDEROS, false, { metodo: 'camino', args: [1, 4], antes: ['calcular', []] }),
  },
});
