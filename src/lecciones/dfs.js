import { SENDEROS, tablaArreglos } from '../escenas/grafo.js';

/** Estado de DFS: el orden de visita, las llamadas abiertas y los senderos por los que avanzó. */
function est(orden, pila, arbol, mas = {}) {
  const v = pila.at(-1);
  return {
    aristas: SENDEROS,
    compania: 'llamadas',
    pila,
    visto: orden,
    fichas: Object.fromEntries(orden.map((x, i) => [x, i + 1])),
    arbol,
    salida: orden,
    ...(v === undefined ? {} : { activo: v, punteros: { v } }),
    tabla: tablaArreglos({ visitado: SENDEROS.slice(0, 7).map((_, i) => orden.includes(i)) }, { mira: v }),
    ...mas,
  };
}
const AVANCE = [[0, 1], [1, 3], [3, 2], [2, 4], [4, 5], [5, 6]];
const FIN = [0, 1, 3, 2, 4, 5, 6];
const PILA = [0, 2, 4, 5, 6, 3, 1];

export const dfs = {
  id: 'dfs',
  titulo: 'DFS: recorrido en profundidad',
  corto: 'DFS',
  escena: 'grafo',
  java: 'DFS',
  pseudocodigo: [
    'recorrer(grafo, v):',
    '    visitado[v] ← verdadero',
    '    agregar v al orden',
    '    para cada vecino w de v:',
    '        si no visitado[w]: recorrer(grafo, w)',
    '',
    'conPila(grafo, origen):',
    '    poner origen en la pila',
    '    mientras la pila no esté vacía:',
    '        v ← sacar de la pila',
    '        si no visitado[v]:',
    '            visitado[v] ← verdadero; agregar v al orden',
    '            para cada vecino w de v sin visitar:',
    '                poner w en la pila',
  ],
  pasos: [
    {
      titulo: 'Avanzar antes de mirar a los lados',
      texto: ['BFS revisa todos los vecinos antes de seguir. DFS hace lo contrario: entra al primer vecino que no conoce y desde ahí repite. La ficha es el turno de cada edificio.'],
      estado: est([0], [0], []),
      codigo: ['recorrer> visitado[v] = true;', 'recorrer> orden.add(v);'],
      pseudo: [2, 3],
    },
    {
      titulo: 'recorrer: una llamada dentro de otra',
      texto: ['Desde Portería se entra a Biblioteca y, sin volver, de ahí a Auditorio. Cafetería tendrá que esperar. Las llamadas de 0 y 1 siguen abiertas, detenidas a mitad de su ciclo.'],
      estado: est([0, 1, 3], [0, 1, 3], AVANCE.slice(0, 2), { via: [[1, 3]] }),
      codigo: ['recorrer> for (int w : grafo.vecinos(v)) {', 'recorrer> if (!visitado[w]) {', 'recorrer(grafo, w);'],
      pseudo: [4, 5],
    },
    {
      titulo: 'recorrer: visitado evita dar vueltas',
      texto: ['Auditorio entra a Cafetería. Su primer vecino es Portería, que ya está visitada y se ignora. Sin esa marca, el recorrido giraría para siempre por 0, 1, 3 y 2.'],
      estado: est([0, 1, 3, 2], [0, 1, 3, 2], AVANCE.slice(0, 3), { punteros: { v: 2, w: 0 }, via: [[2, 0]] }),
      codigo: ['recorrer> if (!visitado[w]) {'],
      pseudo: [5],
    },
    {
      titulo: 'recorrer: hasta el fondo',
      texto: ['Se sigue por Laboratorio, Gimnasio y Coliseo. Hay siete llamadas abiertas, una por edificio. En un grafo en fila la pila llega a tener V llamadas y Java puede lanzar <code>StackOverflowError</code>.'],
      estado: est(FIN, FIN, AVANCE),
      codigo: ['recorrer(grafo, w);'],
      pseudo: [5],
    },
    {
      titulo: 'recorrer: regresar',
      texto: ['Coliseo no tiene vecinos nuevos y su llamada termina. También las de 5, 4 y 2. Auditorio retoma su ciclo donde iba: le faltaba mirar a Gimnasio, que ya está visitado.'],
      estado: est(FIN, [0, 1, 3], AVANCE, { punteros: { v: 3, w: 5 }, via: [[3, 5]] }),
      codigo: ['recorrer> for (int w : grafo.vecinos(v)) {', 'recorrer> if (!visitado[w]) {'],
      pseudo: [4, 5],
    },
    {
      titulo: 'DFS no busca el camino más corto',
      texto: ['El camino de DFS hasta Coliseo tiene 6 senderos; el de BFS, 4. DFS sirve para otras preguntas: qué se alcanza, en cuántas partes está dividido un grafo y si tiene ciclos.'],
      estado: est(FIN, [], AVANCE, { via: AVANCE, activo: [0, 6] }),
      codigo: ['public List<Integer> orden() {'],
      pseudo: [1],
    },
    {
      titulo: 'conPila: la pila la llevas tú',
      texto: ['La recursión se puede cambiar por una pila propia. Portería ya salió y dejó en la pila a Biblioteca y, encima, a Cafetería.'],
      estado: est([0], [], [], { compania: 'pila', cola: [2, 1], activo: 0, punteros: { v: 0 } }),
      codigo: ['Deque<Integer> pila = new ArrayDeque<>();', 'int v = pila.pop();', 'pila.push(w);'],
      pseudo: [8, 10, 14],
    },
    {
      titulo: 'conPila: otro orden, también válido',
      texto: ['Sale el último que entró, así que se sigue por Cafetería y no por Biblioteca. El orden queda 0, 2, 4, 5, 6, 3, 1. Un vértice puede estar dos veces en la pila, y por eso se revisa <code>visitado</code> al sacarlo.'],
      estado: est(PILA, [], [], { compania: 'pila', cola: [] }),
      codigo: ['conPila> if (!visitado[v]) {', 'conPila> visitado[v] = true;'],
      pseudo: [11, 12],
    },
    {
      titulo: 'Mismo costo, distinta forma',
      texto: ['Los dos visitan cada vértice una vez y miran cada arista desde sus extremos: O(V + E). Cambia quién guarda lo pendiente.'],
      tabla: [['', 'BFS', 'DFS'], ['Lo pendiente', 'Cola', 'Pila o recursión'], ['Avanza', 'Por capas', 'Hasta el fondo'], ['Camino con menos aristas', 'Sí', 'No'], ['Útil para', 'Distancias', 'Componentes y ciclos']],
      estado: est(FIN, [], AVANCE),
      codigo: ['public void recorrer(Grafo grafo, int v) {', 'public void conPila(Grafo grafo, int origen) {'],
      pseudo: [1, 7],
    },
  ],
  preguntas: [
    {
      texto: 'Desde Portería, si los vecinos se revisaran de mayor a menor, ¿cuál sería el orden del DFS recursivo?',
      opciones: ['0, 2, 4, 5, 6, 3, 1', '0, 1, 3, 2, 4, 5, 6', '0, 2, 1, 4, 3, 5, 6', '0, 2, 3, 1, 4, 5, 6'],
      correcta: 0,
      porque: 'De 0 se entra a 2, de ahí a 4, a 5 y a 6. Al regresar a 5 falta el 3, y desde él, el 1. Es el mismo orden que dio la versión con pila.',
    },
    {
      texto: '¿Qué pasa si se quita la revisión de visitado en recorrer?',
      opciones: ['Funciona, pero cuesta más', 'Se visitan menos vértices', 'En un grafo con aristas no dirigidas nunca termina', 'Solo falla si hay ciclos de tres o más vértices'],
      correcta: 2,
      porque: 'Basta una arista: de 0 se pasa a 1, de 1 se vuelve a 0 y así hasta StackOverflowError. No hace falta un ciclo largo.',
    },
    {
      texto: 'Un laberinto es un grafo: cada cruce es un vértice. ¿Qué garantiza DFS?',
      opciones: ['Encontrar la salida más cercana', 'Encontrar alguna salida, si se puede llegar', 'Encontrar todas las rutas posibles', 'Pasar una sola vez por cada pasillo'],
      correcta: 1,
      porque: 'DFS alcanza todo lo que es alcanzable. Para la salida más cercana, contando cruces, se usa BFS.',
    },
  ],
};
