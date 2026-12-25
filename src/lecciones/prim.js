import { MINUTOS, SENDEROS, tablaArreglos, V } from '../escenas/grafo.js';

const ORDEN = [[0, 1], [0, 2], [2, 3], [3, 5], [5, 4], [5, 6]];
/** Estado cuando el árbol tiene las primeras `n` aristas. */
function est(n, total, candidatos, mas = {}) {
  const arbol = ORDEN.slice(0, n);
  const visto = [0, ...arbol.map(([, w]) => w)];
  return {
    aristas: SENDEROS,
    pesos: MINUTOS,
    compania: 'prioridad',
    candidatos,
    visto,
    fichas: Object.fromEntries(visto.map((v) => [v, '✓'])),
    arbol,
    tabla: tablaArreglos({ visitado: Array.from({ length: V }, (_, v) => visto.includes(v)) }, { mira: visto.at(-1) }),
    vars: { total },
    ...mas,
  };
}

export const prim = {
  id: 'prim',
  titulo: 'Prim: una red que crece',
  corto: 'Prim',
  escena: 'grafo',
  java: 'Prim',
  pseudocodigo: [
    'construir(grafo, origen):',
    '    visitar(origen)',
    '    mientras la cola no esté vacía:',
    '        x ← sacar la arista de menor peso',
    '        si x llega a un vértice w sin visitar:',
    '            agregar x al árbol',
    '            total ← total + peso de x',
    '            visitar(w)',
    '',
    'visitar(v):',
    '    visitado[v] ← verdadero',
    '    poner en la cola las aristas de v hacia vértices sin visitar',
  ],
  pasos: [
    {
      titulo: 'Conectar todo gastando lo menos posible',
      texto: ['Ahora cada número es lo que cuesta llevar un cable por ese sendero. Hay que unir los siete edificios al menor costo total. La respuesta nunca tiene ciclos: es un <strong>árbol de expansión mínima</strong>, con V − 1 = 6 aristas.'],
      estado: { aristas: SENDEROS, pesos: MINUTOS },
      codigo: ['public class Prim {'],
      pseudo: [1],
    },
    {
      titulo: 'visitar: las aristas que salen del árbol',
      texto: ['El árbol empieza con un solo edificio, Portería. Entran a la cola de prioridad los senderos que lo unen con los demás: 0–1 cuesta 2 y 0–2 cuesta 4.'],
      estado: est(0, 0, ['0–1 · 2', '0–2 · 4'], { activo: 0, punteros: { v: 0 } }),
      codigo: ['visitar(grafo, origen);', 'visitado[v] = true;', 'cola.add(x);'],
      pseudo: [2, 11, 12],
    },
    {
      titulo: 'construir: siempre la más barata',
      texto: ['Sale 0–1 y Biblioteca entra al árbol. Ahora también se puede crecer por 1–3, que cuesta 7.'],
      estado: est(1, 2, ['0–2 · 4', '1–3 · 7'], { activo: 1, via: [[0, 1]], punteros: { v: 1 } }),
      codigo: ['Arista x = cola.poll();', 'arbol.add(x);', 'total = total + x.peso();', 'visitar(grafo, w);'],
      pseudo: [4, 6, 7, 8],
    },
    {
      titulo: 'construir: crecer por otro lado',
      texto: ['Sale 0–2, que cuesta 4. No importa que no salga del último edificio que entró: la cola reúne las aristas de <strong>todo</strong> el árbol. Cafetería aporta 2–3 y 2–4.'],
      estado: est(2, 6, ['2–3 · 3', '1–3 · 7', '2–4 · 8'], { activo: 2, via: [[0, 2]], punteros: { v: 2 } }),
      codigo: ['Arista x = cola.poll();', 'cola.add(x);'],
      pseudo: [4, 12],
    },
    {
      titulo: 'Una arista que ya no sirve',
      texto: ['Sale 2–3 y entra Auditorio. El sendero 1–3 sigue en la cola, pero sus dos extremos ya están en el árbol: agregarlo cerraría un ciclo.'],
      estado: est(3, 9, ['3–5 · 2', '1–3 · 7', '2–4 · 8'], { activo: 3, via: [[2, 3]], punteros: { v: 3 }, descartadas: [[1, 3]] }),
      codigo: ['arbol.add(x);', 'if (!visitado[x.hacia()]) {'],
      pseudo: [6, 12],
    },
    {
      titulo: 'construir: dos baratas seguidas',
      texto: ['Entran 3–5 y luego 5–4, que cuestan 2 y 1. La arista más barata del campus se usó de quinta, porque antes el árbol no la tocaba.'],
      estado: est(5, 12, ['1–3 · 7', '2–4 · 8', '5–6 · 9'], { activo: 4, via: [[3, 5], [5, 4]], punteros: { v: 4 }, descartadas: [[1, 3], [2, 4]] }),
      codigo: ['total = total + x.peso();', 'visitar(grafo, w);'],
      pseudo: [7, 8],
    },
    {
      titulo: 'construir: ignorar las que sobran',
      texto: ['Salen 1–3 y 2–4. Las dos llegan a edificios visitados, así que no pasa nada y el total sigue en 12.'],
      estado: est(5, 12, ['5–6 · 9'], { via: [[2, 4]], punteros: { w: 4 }, descartadas: [[1, 3], [2, 4]] }),
      codigo: ['int w = x.hacia();', 'if (!visitado[w]) {'],
      pseudo: [5],
    },
    {
      titulo: 'El árbol completo',
      texto: ['Entra 5–6, la más cara de todas: es la única forma de llegar a Coliseo. Son seis aristas y el total es 21. No hay otra forma de unir todo que cueste menos.'],
      estado: est(6, 21, [], { descartadas: [[1, 3], [2, 4]] }),
      codigo: ['while (!cola.isEmpty()) {'],
      pseudo: [3],
    },
    {
      titulo: 'Por qué funciona y cuánto cuesta',
      texto: ['En cada momento hay edificios dentro y fuera del árbol, y alguna arista tiene que unirlos: tomar la más barata nunca estorba. Cuesta O(E log V). Se parece a Dijkstra, pero la cola compara <strong>el peso de la arista</strong>, no la distancia desde el origen.'],
      estado: est(6, 21, [], { descartadas: [[1, 3], [2, 4]] }),
      codigo: ['private final PriorityQueue<Arista> cola = new PriorityQueue<>();', 'Arista x = cola.poll();'],
      pseudo: [4],
    },
  ],
  preguntas: [
    {
      texto: 'Si Prim empieza en Coliseo en lugar de Portería, ¿qué pasa con el costo total?',
      opciones: ['Sube, porque empieza por la arista más cara', 'Baja', 'Es el mismo', 'Depende del orden de los vecinos'],
      correcta: 2,
      porque: 'Desde cualquier vértice se llega a un árbol de costo mínimo. Cambia el orden en que entran las aristas.',
    },
    {
      texto: 'A–B cuesta 2, B–C cuesta 2 y A–C cuesta 3. ¿En qué se diferencian el árbol de Prim y el de caminos de Dijkstra desde A?',
      opciones: ['No se diferencian', 'Prim usa A–B y B–C; Dijkstra usa A–B y A–C', 'Prim usa las tres', 'Dijkstra usa A–B y B–C'],
      correcta: 1,
      porque: 'Unir todo cuesta 4 con las dos de 2. Pero para ir de A hasta C, la directa cuesta 3 y por B serían 4.',
    },
    {
      texto: 'El grafo tiene dos componentes conexas. ¿Qué devuelve Prim desde un vértice?',
      opciones: ['El árbol mínimo de todo el grafo', 'El árbol mínimo de la componente de ese vértice', 'Una lista vacía', 'No termina'],
      correcta: 1,
      porque: 'La cola solo recibe aristas que tocan el árbol. Cuando se vacía, lo que no se alcanzó queda por fuera.',
    },
  ],
};
