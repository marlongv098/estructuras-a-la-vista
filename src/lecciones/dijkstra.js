import { comoDistancia, LEJOS, MINUTOS, SENDEROS, tablaArreglos } from '../escenas/grafo.js';

const [X, NO] = [LEJOS, -1];
/** Estado de Dijkstra a partir de sus arreglos. `listos` son los que ya salieron de la cola. */
function est(distancia, anterior, listos, candidatos, { nuevos = [], ...mas } = {}) {
  const llegados = distancia.flatMap((d, v) => (d < X ? [v] : []));
  return {
    aristas: SENDEROS,
    pesos: MINUTOS,
    compania: 'prioridad',
    candidatos,
    visto: listos,
    fichas: Object.fromEntries(llegados.map((v) => [v, distancia[v]])),
    arbol: llegados.filter((v) => anterior[v] >= 0).map((v) => [anterior[v], v]),
    via: nuevos.map((v) => [anterior[v], v]),
    tabla: tablaArreglos({ distancia: distancia.map(comoDistancia), anterior }, { on: nuevos, mira: mas.punteros?.v }),
    ...mas,
  };
}
const FIN = [[0, 2, 4, 7, 10, 9, 18], [NO, 0, 0, 2, 5, 3, 5], [0, 1, 2, 3, 4, 5, 6], []];

export const dijkstra = {
  id: 'dijkstra',
  titulo: 'Dijkstra: el camino de menor peso',
  corto: 'Dijkstra',
  escena: 'grafo',
  java: ['Dijkstra', 'GrafoPesos', 'Arista'],
  pseudocodigo: [
    'calcular(grafo, origen):',
    '    distancia ← ∞ en todos; anterior ← −1 en todos',
    '    distancia[origen] ← 0',
    '    poner (origen, 0) en la cola de prioridad',
    '    mientras la cola no esté vacía:',
    '        v ← sacar el de menor distancia',
    '        si v no está listo:',
    '            marcar v como listo',
    '            para cada arista de v a w:',
    '                nueva ← distancia[v] + peso',
    '                si nueva < distancia[w]:',
    '                    distancia[w] ← nueva; anterior[w] ← v',
    '                    poner (w, nueva) en la cola',
    '',
    'camino(destino): seguir anterior desde destino, como en BFS',
  ],
  pasos: [
    {
      titulo: 'Menos senderos no es menos tiempo',
      texto: ['Cada sendero tiene un <strong>peso</strong>: los minutos que toma. A Laboratorio se llega con dos senderos en 4 + 8 = 12 minutos, pero con cuatro se tarda 4 + 3 + 2 + 1 = 10. BFS cuenta senderos y no lo ve.'],
      estado: { aristas: SENDEROS, pesos: MINUTOS, activo: [0, 2, 3, 5, 4], via: [[0, 2], [2, 3], [3, 5], [5, 4]] },
      codigo: ['public record Arista(int desde, int hacia, int peso) implements Comparable<Arista> {', 'public void agregarArista(int a, int b, int peso) {'],
      pseudo: [],
    },
    {
      titulo: 'calcular: solo se conoce el origen',
      texto: ['La Portería queda a 0 minutos y los demás en ∞. En la cola de prioridad no sale el que llegó primero, sino <strong>el de menor distancia</strong>. Es el montículo del capítulo 5.'],
      estado: est([0, X, X, X, X, X, X], Array(7).fill(NO), [], ['Portería 0'], { activo: 0 }),
      codigo: ['Arrays.fill(distancia, INFINITO);', 'distancia[origen] = 0;', 'cola.add(new Entrada(origen, 0));'],
      pseudo: [2, 3, 4],
    },
    {
      titulo: 'calcular: anotar a los vecinos',
      texto: ['Sale Portería. Biblioteca queda a 2 minutos y Cafetería a 4. Son las mejores distancias conocidas hasta ahora; todavía pueden bajar.'],
      estado: est([0, 2, 4, X, X, X, X], [NO, 0, 0, NO, NO, NO, NO], [0], ['Biblioteca 2', 'Cafetería 4'], { nuevos: [1, 2], activo: 0, punteros: { v: 0 } }),
      codigo: ['int nueva = distancia[v] + x.peso();', 'distancia[w] = nueva;', 'anterior[w] = v;', 'cola.add(new Entrada(w, nueva));'],
      pseudo: [9, 10, 12, 13],
    },
    {
      titulo: 'calcular: sale el más cercano',
      texto: ['Sale Biblioteca, con 2. Por ella se llega a Auditorio en 2 + 7 = 9 minutos.'],
      estado: est([0, 2, 4, 9, X, X, X], [NO, 0, 0, 1, NO, NO, NO], [0, 1], ['Cafetería 4', 'Auditorio 9'], { nuevos: [3], activo: 1, punteros: { v: 1, w: 3 }, vars: { nueva: 9 } }),
      codigo: ['int v = cola.poll().vertice();', 'int nueva = distancia[v] + x.peso();'],
      pseudo: [6, 10],
    },
    {
      titulo: 'calcular: encontrar algo mejor',
      texto: ['Sale Cafetería. Por ella se llega a Auditorio en 4 + 3 = 7, menos que 9: cambian su distancia y su anterior. A esto se le llama <strong>relajar</strong> la arista. Laboratorio queda en 12.'],
      estado: est([0, 2, 4, 7, 12, X, X], [NO, 0, 0, 2, 2, NO, NO], [0, 1, 2], ['Auditorio 7', 'Auditorio 9', 'Laboratorio 12'], { nuevos: [3, 4], activo: 2, punteros: { v: 2 } }),
      codigo: ['if (nueva < distancia[w]) {', 'distancia[w] = nueva;', 'anterior[w] = v;'],
      pseudo: [11, 12],
    },
    {
      titulo: 'Por qué el que sale ya está listo',
      texto: ['Sale Auditorio con 7. Otro camino hasta él pasaría por alguien de la cola, que está a 7 o más, así que no puede mejorar. La entrada vieja, Auditorio 9, sigue en la cola: cuando salga se ignora, porque ya está <code>listo</code>.'],
      estado: est([0, 2, 4, 7, 12, 9, X], [NO, 0, 0, 2, 2, 3, NO], [0, 1, 2, 3], ['Auditorio 9', 'Gimnasio 9', 'Laboratorio 12'], { nuevos: [5], activo: 3, punteros: { v: 3, w: 5 } }),
      codigo: ['if (!listo[v]) {', 'listo[v] = true;'],
      pseudo: [7, 8],
    },
    {
      titulo: 'calcular: cuatro senderos ganan',
      texto: ['Sale Gimnasio, con 9. Laboratorio baja de 12 a 10 y Coliseo queda en 18. Ya nada podrá mejorarlos.'],
      estado: est([0, 2, 4, 7, 10, 9, 18], FIN[1], [0, 1, 2, 3, 5], ['Laboratorio 10', 'Laboratorio 12', 'Coliseo 18'], { nuevos: [4, 6], activo: 5, punteros: { v: 5 } }),
      codigo: ['if (nueva < distancia[w]) {', 'distancia[w] = nueva;'],
      pseudo: [11, 12],
    },
    {
      titulo: 'camino: igual que en BFS',
      texto: ['Se lee <code>anterior</code> desde el destino: al 4 se llegó desde el 5, al 5 desde el 3, al 3 desde el 2 y al 2 desde el 0. El camino es 0, 2, 3, 5, 4 y toma 10 minutos.'],
      estado: est(...FIN, { activo: [0, 2, 3, 5, 4], via: [[0, 2], [2, 3], [3, 5], [5, 4]], salida: [0, 2, 3, 5, 4] }),
      codigo: ['int v = destino;', 'camino.addFirst(v);', 'v = anterior[v];'],
      pseudo: [15],
    },
    {
      titulo: 'Cuánto cuesta y cuándo no sirve',
      texto: ['Cada arista mete como mucho una entrada a la cola en cada sentido, y sacarla cuesta O(log V): en total, O((V + E) log V). Con <strong>pesos negativos</strong> puede fallar: uno que ya está listo todavía podría mejorar.'],
      estado: est(...FIN),
      codigo: ['while (!cola.isEmpty()) {', 'int v = cola.poll().vertice();'],
      pseudo: [5, 6],
    },
  ],
  preguntas: [
    {
      texto: 'Si todas las aristas pesan lo mismo, ¿qué relación hay entre Dijkstra y BFS?',
      opciones: ['Dan caminos con el mismo peso total', 'Dijkstra no termina', 'BFS da caminos más pesados', 'Dijkstra es más rápido'],
      correcta: 0,
      porque: 'Con pesos iguales, menos aristas es también menos peso. BFS lo logra sin cola de prioridad, en O(V + E).',
    },
    {
      texto: 'Se suman 5 minutos a cada sendero del campus. ¿El mejor camino a Laboratorio sigue siendo 0, 2, 3, 5, 4?',
      opciones: ['Sí, porque todos suben igual', 'Sí, porque Dijkstra no depende de los pesos', 'No: ahora gana 0, 2, 4', 'No se puede saber'],
      correcta: 2,
      porque: 'El de cuatro senderos sube 20 y queda en 30. El de dos sube 10 y queda en 22. Sumar lo mismo castiga a los caminos con más aristas.',
    },
    {
      texto: 'Un mismo vértice aparece tres veces en la cola de prioridad. ¿Qué pasa?',
      opciones: ['Es un error del programa', 'Se procesa tres veces', 'Se queda con la última distancia que salió', 'Solo cuenta la primera vez que sale'],
      correcta: 3,
      porque: 'La primera que sale es la de menor distancia. Las otras encuentran listo[v] en true y no hacen nada.',
    },
  ],
};
