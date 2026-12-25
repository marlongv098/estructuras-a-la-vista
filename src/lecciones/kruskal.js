import { MINUTOS, SENDEROS, tablaArreglos } from '../escenas/grafo.js';

const LISTA = ['4–5 · 1', '0–1 · 2', '3–5 · 2', '2–3 · 3', '0–2 · 4', '1–3 · 7', '2–4 · 8', '5–6 · 9'];
const ENTRAN = [[4, 5], [0, 1], [3, 5], [2, 3], [0, 2], [5, 6]];
const raiz = (padre, v) => (padre[v] === v ? v : raiz(padre, padre[v]));
/** Estado con `n` aristas en el árbol; `va` es la que se está revisando. */
function est(padre, tamano, n, total, va, { on, mira, ...mas } = {}) {
  const arbol = ENTRAN.slice(0, n);
  return {
    aristas: SENDEROS,
    pesos: MINUTOS,
    compania: 'aristas',
    candidatos: LISTA.slice(va),
    visto: [...new Set(arbol.flat())],
    fichas: Object.fromEntries(padre.map((_, v) => [v, raiz(padre, v)])),
    arbol,
    tabla: tablaArreglos({ padre, tamano }, { on, mira }),
    vars: { total },
    ...mas,
  };
}
const SOLOS = [[0, 1, 2, 3, 4, 5, 6], Array(7).fill(1)];
const SEIS = [[4, 0, 4, 4, 4, 4, 6], [2, 1, 1, 1, 6, 1, 1]];
const TODOS = [[4, 0, 4, 4, 4, 4, 4], [2, 1, 1, 1, 7, 1, 1]];
const FUERA = [[1, 3], [2, 4]];

export const kruskal = {
  id: 'kruskal',
  titulo: 'Kruskal: de la más barata a la más cara',
  corto: 'Kruskal',
  escena: 'grafo',
  java: ['Kruskal', 'UnionFind'],
  pseudocodigo: [
    'construir(grafo):',
    '    cada vértice empieza en su propio grupo',
    '    ordenar las aristas de menor a mayor peso',
    '    para cada arista x:',
    '        si unir(un extremo, el otro):',
    '            agregar x al árbol; total ← total + peso de x',
    '',
    'raiz(v): subir por padre hasta uno que sea su propio padre',
    '',
    'unir(a, b):',
    '    si raiz(a) = raiz(b): devolver falso',
    '    poner la raíz del grupo menor debajo de la del mayor',
    '    devolver verdadero',
  ],
  pasos: [
    {
      titulo: 'El mismo problema, visto por aristas',
      texto: ['Otra vez hay que unir los siete edificios al menor costo. Prim hace crecer un solo árbol. Kruskal mira la lista completa de senderos, <strong>del más barato al más caro</strong>, y acepta cada uno si no cierra un ciclo.'],
      estado: { aristas: SENDEROS, pesos: MINUTOS, activo: [4, 5], via: [[4, 5]] },
      codigo: ['public class Kruskal {'],
      pseudo: [1],
    },
    {
      titulo: 'construir: siete grupos de uno',
      texto: ['Se ordenan las aristas y cada edificio empieza solo. La ficha es la <strong>raíz</strong> de su grupo: por ahora, él mismo. Dos edificios están conectados si tienen la misma raíz.'],
      estado: est(...SOLOS, 0, 0, 0),
      codigo: ['UnionFind partes = new UnionFind(grafo.vertices());', 'Collections.sort(aristas);', 'padre[v] = v;'],
      pseudo: [2, 3],
    },
    {
      titulo: 'unir: dos grupos se vuelven uno',
      texto: ['4–5 cuesta 1. Sus raíces son 4 y 5, distintas: se acepta. El 5 queda debajo del 4, y el grupo del 4 pasa a tener dos.'],
      estado: est([0, 1, 2, 3, 4, 4, 6], [1, 1, 1, 1, 2, 1, 1], 1, 1, 0, { activo: [4, 5], via: [[4, 5]], on: [5] }),
      codigo: ['boolean unio = partes.unir(x.desde(), x.hacia());', 'arbol.add(x);', 'padre[menor] = mayor;'],
      pseudo: [5, 6, 12],
    },
    {
      titulo: 'unir: el grupo pequeño va debajo',
      texto: ['Entra 0–1 en otro lado del campus. Luego 3–5: el grupo de 3 tiene uno y el de 5 tiene dos, así que la raíz 3 queda debajo de la 4. Unir así mantiene los caminos cortos: O(log V).'],
      estado: est([0, 0, 2, 4, 4, 4, 6], [2, 1, 1, 1, 3, 1, 1], 3, 5, 2, { activo: [3, 5], via: [[3, 5]], on: [3] }),
      codigo: ['if (tamano[mayor] < tamano[menor]) {', 'padre[menor] = mayor;', 'tamano[mayor] = tamano[mayor] + tamano[menor];'],
      pseudo: [12],
    },
    {
      titulo: 'construir: los grupos se juntan',
      texto: ['Entran 2–3 y 0–2. Esta última une al grupo de Portería y Biblioteca con el grande. Solo cambió <code>padre[0]</code>, y con eso pasaron los dos.'],
      estado: est(...SEIS, 5, 12, 4, { activo: [0, 2], via: [[0, 2]], on: [0] }),
      codigo: ['padre[menor] = mayor;', 'total = total + x.peso();'],
      pseudo: [6, 12],
    },
    {
      titulo: 'raiz: subir hasta el final',
      texto: ['¿Cuál es la raíz de Biblioteca? <code>padre[1]</code> es 0, <code>padre[0]</code> es 4 y <code>padre[4]</code> es él mismo. La raíz es 4, igual que la de Auditorio.'],
      estado: est(...SEIS, 5, 12, 5, { activo: [1, 0, 4], on: [1, 0, 4] }),
      codigo: ['while (padre[v] != v) {', 'v = padre[v];'],
      pseudo: [8],
    },
    {
      titulo: 'unir: devolver falso',
      texto: ['Por eso 1–3 se descarta: ya hay un camino entre los dos y agregarla cerraría un ciclo. Con 2–4 pasa lo mismo.'],
      estado: est(...SEIS, 5, 12, 6, { activo: [2, 4], via: [[2, 4]], descartadas: FUERA }),
      codigo: ['if (mayor == menor) {', 'return false;'],
      pseudo: [11],
    },
    {
      titulo: 'El mismo total que Prim',
      texto: ['Entra 5–6 y queda un solo grupo. Son seis aristas y el total es 21. Las aristas entraron en otro orden, pero aquí el árbol es el mismo.'],
      estado: est(...TODOS, 6, 21, 7, { activo: [5, 6], via: [[5, 6]], descartadas: FUERA }),
      codigo: ['if (unio) {', 'arbol.add(x);', 'total = total + x.peso();'],
      pseudo: [5, 6],
    },
    {
      titulo: 'Cuánto cuesta y cuál escoger',
      texto: ['Ordenar es lo más caro: O(E log E). Kruskal es cómodo si ya se tiene la lista de aristas o si son pocas. Prim crece desde los vecinos de cada vértice. Si el grafo no es conexo, Kruskal da un árbol por cada componente.'],
      estado: est(...TODOS, 6, 21, 8, { descartadas: FUERA }),
      codigo: ['Collections.sort(aristas);', 'for (Arista x : aristas) {'],
      pseudo: [3, 4],
    },
  ],
  preguntas: [
    {
      texto: 'Un grafo conexo tiene 50 vértices y 200 aristas. ¿Cuándo puede detenerse Kruskal?',
      opciones: ['Después de revisar 49 aristas', 'Cuando haya aceptado 49 aristas', 'Cuando rechace la primera', 'Solo al revisar las 200'],
      correcta: 1,
      porque: 'Un árbol con 50 vértices tiene 49 aristas. Con 49 aceptadas queda un solo grupo y las demás se rechazarían.',
    },
    {
      texto: 'Todas las aristas de un grafo conexo tienen pesos distintos. ¿Cuál entra siempre al árbol de expansión mínima?',
      opciones: ['La más barata', 'La más cara', 'Las que tocan el vértice 0', 'Ninguna es segura'],
      correcta: 0,
      porque: 'Kruskal la revisa de primera, cuando cada vértice está solo, y nunca puede cerrar un ciclo. La más cara entra solo si es un puente.',
    },
    {
      texto: '¿Qué pasaría si unir pusiera siempre la raíz de b debajo de la de a, sin mirar los tamaños?',
      opciones: ['Daría un árbol más caro', 'Aceptaría aristas que cierran ciclos', 'Sería correcto, pero raiz podría tardar O(V)', 'No compilaría'],
      correcta: 2,
      porque: 'Los grupos serían los mismos. Lo que cambia es la altura: los padres podrían quedar en fila, como en un ABB mal armado.',
    },
  ],
};
