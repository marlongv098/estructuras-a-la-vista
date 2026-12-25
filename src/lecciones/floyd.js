import { LEJOS, MINUTOS, SENDEROS, tablaDistancias, V } from '../escenas/grafo.js';

/** La matriz en el momento en que se acaba de revisar la pareja [i][j] con ese k. */
function hasta(k, i = V - 1, j = V - 1) {
  const d = Array.from({ length: V }, (_, a) => Array.from({ length: V }, (__, b) => (a === b ? 0 : LEJOS)));
  SENDEROS.forEach(([a, b], n) => { d[a][b] = MINUTOS[n]; d[b][a] = MINUTOS[n]; });
  const ultimo = k * V * V + i * V + j;
  for (let n = 0; n <= ultimo; n += 1) {
    const [x, y, z] = [Math.floor(n / (V * V)), Math.floor(n / V) % V, n % V];
    d[y][z] = Math.min(d[y][z], d[y][x] + d[x][z]);
  }
  return d;
}
const est = (matriz, { k, on, ...mas } = {}) => ({
  aristas: SENDEROS, pesos: MINUTOS, tabla: tablaDistancias(matriz, { k, on }), ...(k === undefined ? {} : { activo: k, vars: { k } }), ...mas,
});
const FIN = hasta(V - 1);

export const floyd = {
  id: 'floyd',
  titulo: 'Floyd-Warshall: entre todos los pares',
  corto: 'Floyd-Warshall',
  escena: 'grafo',
  java: 'FloydWarshall',
  pseudocodigo: [
    'preparar:',
    '    distancia[i][j] ← peso de la arista; 0 si i = j; ∞ si no hay',
    '    siguiente[i][j] ← j si hay arista; −1 si no',
    'calcular:',
    '    para cada k:',
    '        para cada i:',
    '            para cada j:',
    '                porK ← distancia[i][k] + distancia[k][j]',
    '                si porK < distancia[i][j]:',
    '                    distancia[i][j] ← porK',
    '                    siguiente[i][j] ← siguiente[i][k]',
    '',
    'camino(origen, destino): avanzar con siguiente hasta destino',
  ],
  pasos: [
    {
      titulo: 'Una tabla con todas las respuestas',
      texto: ['Dijkstra responde desde un origen. Ahora se quieren los minutos entre <strong>cualquier</strong> pareja de edificios. La matriz empieza con lo que se sabe: los senderos directos, 0 en la diagonal y ∞ donde no hay sendero.'],
      estado: est(hasta(0, 0, 0)),
      codigo: ['Arrays.fill(distancia[v], INFINITO);', 'distancia[v][v] = 0;', 'distancia[v][x.hacia()] = x.peso();'],
      pseudo: [2, 3],
    },
    {
      titulo: 'calcular: ¿y si paso por Portería?',
      texto: ['Con <code>k = 0</code> se permite pasar por Portería. De Biblioteca a Cafetería no había sendero; por el 0 son 2 + 4 = 6 minutos. Se suman una casilla de la columna 0 y otra de la fila 0.'],
      estado: est(hasta(0, 1, 2), { k: 0, on: [[1, 2]], punteros: { k: 0, i: 1, j: 2 }, via: [[1, 0], [0, 2]], vars: { porK: 6 } }),
      codigo: ['for (int k = 0; k < n; k++) {', 'int porK = distancia[i][k] + distancia[k][j];', 'distancia[i][j] = porK;'],
      pseudo: [5, 8, 10],
    },
    {
      titulo: 'calcular: ahora también por Biblioteca',
      texto: ['Con <code>k = 1</code> se puede ir de Portería a Auditorio en 2 + 7 = 9. Antes era ∞.'],
      estado: est(hasta(1, 0, 3), { k: 1, on: [[0, 3]], punteros: { k: 1, i: 0, j: 3 }, via: [[0, 1], [1, 3]], vars: { porK: 9 } }),
      codigo: ['int porK = distancia[i][k] + distancia[k][j];', 'if (porK < distancia[i][j]) {'],
      pseudo: [8, 9],
    },
    {
      titulo: 'calcular: mejorar lo que ya había',
      texto: ['Con <code>k = 2</code>, la misma pareja baja de 9 a 4 + 3 = 7. Después de cada vuelta, la matriz tiene los mejores caminos que usan como intermedios <strong>solo los edificios de 0 a k</strong>.'],
      estado: est(hasta(2, 0, 3), { k: 2, on: [[0, 3]], punteros: { k: 2, i: 0, j: 3 }, via: [[0, 2], [2, 3]], vars: { porK: 7 } }),
      codigo: ['if (porK < distancia[i][j]) {', 'distancia[i][j] = porK;'],
      pseudo: [9, 10],
    },
    {
      titulo: 'calcular: un cruce importante',
      texto: ['Con <code>k = 3</code> aparece Gimnasio para casi todos: por Auditorio se llega a él desde 0, 1 y 2. De Cafetería a Gimnasio son 3 + 2 = 5.'],
      estado: est(hasta(3), { k: 3, on: [[0, 5], [1, 5], [2, 5], [5, 0], [5, 1], [5, 2]], via: [[3, 5]] }),
      codigo: ['for (int i = 0; i < n; i++) {', 'for (int j = 0; j < n; j++) {'],
      pseudo: [6, 7],
    },
    {
      titulo: 'calcular: a veces no cambia nada',
      texto: ['Con <code>k = 4</code> no mejora ninguna pareja: pasar por Laboratorio siempre sale igual o más largo. De todas formas se revisan las 49 casillas.'],
      estado: est(hasta(4), { k: 4 }),
      codigo: ['if (porK < distancia[i][j]) {'],
      pseudo: [9],
    },
    {
      titulo: 'calcular: caminos hechos de caminos',
      texto: ['Con <code>k = 5</code>, de Portería a Laboratorio son 9 + 1 = 10. Ese 9 ya era un camino con dos paradas, 0, 2, 3, 5. No hizo falta buscarlo otra vez: estaba en la tabla.'],
      estado: est(hasta(5, 0, 4), { k: 5, on: [[0, 4]], punteros: { k: 5, i: 0, j: 4 }, via: [[0, 2], [2, 3], [3, 5], [5, 4]], vars: { porK: 10 } }),
      codigo: ['distancia[i][j] = porK;', 'siguiente[i][j] = siguiente[i][k];'],
      pseudo: [10, 11],
    },
    {
      titulo: 'camino: preguntar cuál sigue',
      texto: ['<code>siguiente[i][j]</code> dice a dónde moverse primero. De Biblioteca a Laboratorio: del 1 se va al 3, del 3 al 5 y del 5 al 4. Son 10 minutos.'],
      estado: est(FIN, { on: [[1, 4]], activo: [1, 3, 5, 4], via: [[1, 3], [3, 5], [5, 4]], salida: [1, 3, 5, 4] }),
      codigo: ['while (v != destino) {', 'v = siguiente[v][destino];'],
      pseudo: [13],
    },
    {
      titulo: 'Cuánto cuesta y cuándo conviene',
      texto: ['Son tres ciclos de V: O(V³), sin importar cuántas aristas haya. Aquí son 343 vueltas; con 1000 edificios, mil millones. Conviene en grafos pequeños o densos, si se necesitan muchas parejas. Admite pesos negativos, pero no ciclos de peso negativo.'],
      estado: est(FIN),
      codigo: ['private static final int INFINITO = 1000000;', 'public void calcular() {'],
      pseudo: [4],
    },
  ],
  preguntas: [
    {
      texto: '¿Por qué INFINITO es 1000000 y no Integer.MAX_VALUE?',
      opciones: ['Porque ocupa menos memoria', 'Porque la suma de dos se desborda y queda negativa', 'Porque los caminos no pasan de 1000000', 'Porque Arrays.fill no lo admite'],
      correcta: 1,
      porque: 'distancia[i][k] + distancia[k][j] suma dos infinitos. En un int, MAX_VALUE + MAX_VALUE da −2, que parecería un camino excelente.',
    },
    {
      texto: 'Alguien pone el ciclo de k por dentro, después de i y de j. ¿Qué pasa?',
      opciones: ['Nada, el orden no importa', 'Es más lento', 'Puede dejar distancias mayores que las reales', 'No termina'],
      correcta: 2,
      porque: 'Cada pareja se revisaría una sola vez con todos los k, cuando los tramos que necesita quizá no se han calculado. Con k por fuera, cada vuelta usa la anterior ya completa.',
    },
    {
      texto: 'Después de calcular en un grafo dirigido, distancia[3][3] es −4. ¿Qué significa?',
      opciones: ['Que hay un error en el código', 'Que el vértice 3 no tiene aristas', 'Que el 3 está en un ciclo de peso negativo', 'Que INFINITO es muy pequeño'],
      correcta: 2,
      porque: 'Se puede salir del 3 y volver a él con un peso total negativo. Dando más vueltas bajaría sin límite, así que no hay camino mínimo.',
    },
  ],
};
