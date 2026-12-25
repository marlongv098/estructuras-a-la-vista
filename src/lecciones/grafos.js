import { listasDe, MINUTOS, SENDEROS, tablaListas, tablaMatriz, UNA_VIA } from '../escenas/grafo.js';

const campus = (n, mas = {}) => ({ aristas: SENDEROS.slice(0, n), ...mas });
const matriz = (n, mas = {}, estado = {}) => campus(n, { tabla: tablaMatriz(SENDEROS.slice(0, n), mas), ...estado });
const DE_2 = [[2, 0], [2, 3], [2, 4]];

export const grafos = {
  id: 'grafos',
  titulo: 'Representación de grafos',
  corto: 'Representación de grafos',
  escena: 'grafo',
  java: ['Grafo', 'GrafoMatriz', 'GrafoListas'],
  pseudocodigo: [
    'con matriz:',
    '    agregarArista(a, b):',
    '        matriz[a][b] ← 1',
    '        si no es dirigido: matriz[b][a] ← 1',
    '    hayArista(a, b): devolver matriz[a][b] = 1',
    '    vecinos(v): reunir los w con matriz[v][w] = 1',
    '',
    'con listas:',
    '    agregarArista(a, b):',
    '        agregar b a la lista de a',
    '        si no es dirigido: agregar a a la lista de b',
    '    hayArista(a, b): buscar b en la lista de a',
    '    vecinos(v): devolver la lista de v',
  ],
  pasos: [
    {
      titulo: 'Un campus es un grafo',
      texto: ['Los siete edificios son los <strong>vértices</strong> y los ocho senderos, las <strong>aristas</strong>. Cada fila reúne los edificios que están a la misma cantidad de senderos de la Portería. Cafetería toca tres senderos: su <strong>grado</strong> es 3.'],
      estado: campus(8, { capas: true, activo: 2, via: DE_2 }),
      codigo: ['public interface Grafo {', 'int vertices();'],
      pseudo: [],
    },
    {
      titulo: 'Matriz de adyacencia',
      texto: ['Hay una fila y una columna por edificio, y todo empieza en cero. Los nombres no hacen falta: el código trabaja con los números de 0 a 6.'],
      estado: matriz(0),
      codigo: ['this.matriz = new int[vertices][vertices];'],
      pseudo: [1],
    },
    {
      titulo: 'agregarArista: dos anotaciones',
      texto: ['El sendero entre Portería y Biblioteca se camina en los dos sentidos. Por eso quedan dos unos: en <code>[0][1]</code> y en <code>[1][0]</code>.'],
      estado: matriz(1, { on: [[0, 1], [1, 0]] }, { activo: [0, 1], via: [[0, 1]], punteros: { a: 0, b: 1 } }),
      codigo: ['matriz[a][b] = 1;', 'matriz[b][a] = 1;'],
      pseudo: [2, 3, 4],
    },
    {
      titulo: 'hayArista: una sola casilla',
      texto: ['¿Hay sendero entre Cafetería y Laboratorio? Se mira <code>[2][4]</code> y ya: O(1). La matriz es simétrica, así que <code>[4][2]</code> dice lo mismo.'],
      estado: matriz(8, { on: [[2, 4]] }, { activo: [2, 4], via: [[2, 4]], punteros: { a: 2, b: 4 } }),
      codigo: ['return matriz[a][b] == 1;'],
      pseudo: [5],
    },
    {
      titulo: 'vecinos: toda la fila',
      texto: ['Para saber qué hay junto a Cafetería se revisa la fila 2 completa, también los ceros: O(V). Ocho senderos dejan 16 unos en 49 casillas; el resto es espacio gastado.'],
      estado: matriz(8, { on: DE_2, mira: 2 }, { activo: 2, visto: [0, 3, 4], punteros: { v: 2 } }),
      codigo: ['for (int w = 0; w < matriz.length; w++) {', 'if (matriz[v][w] == 1) {', 'vecinos.add(w);'],
      pseudo: [6],
    },
    {
      titulo: 'Listas de adyacencia',
      texto: ['Cada edificio guarda solo sus vecinos: 16 anotaciones y ningún cero. Pedir los vecinos no cuesta nada, pero para saber si existe el sendero 2–4 hay que recorrer la lista del 2.'],
      estado: campus(8, { tabla: tablaListas(listasDe(SENDEROS), { on: DE_2, mira: 2 }), activo: 2, visto: [0, 3, 4], punteros: { v: 2 } }),
      codigo: ['private final List<List<Integer>> listas = new ArrayList<>();', 'return listas.get(v);', 'return listas.get(a).contains(b);'],
      pseudo: [12, 13],
    },
    {
      titulo: 'Con sentido: grafo dirigido',
      texto: ['Si los senderos son de una sola vía, cada flecha se anota una vez. Hay un 1 en <code>[3][2]</code> y un 0 en <code>[2][3]</code>: la matriz ya no es simétrica. A Coliseo se llega, pero no se sale.'],
      estado: { aristas: UNA_VIA, dirigido: true, activo: [3, 2], via: [[3, 2]], punteros: { a: 3, b: 2 }, tabla: tablaMatriz(UNA_VIA, { dirigido: true, on: [[3, 2]] }) },
      codigo: ['GrafoMatriz.agregarArista> if (!dirigido) {', 'GrafoListas.agregarArista> if (!dirigido) {'],
      pseudo: [4, 11],
    },
    {
      titulo: 'Con pesos: cuánto cuesta cada arista',
      texto: ['En lugar del 1 se guarda el <strong>peso</strong>: aquí, los minutos de cada sendero. Donde no hay sendero va una marca aparte, porque un 0 podría ser un peso. En las listas se guardan parejas de vecino y peso.'],
      estado: campus(8, { pesos: MINUTOS, activo: [2, 4], via: [[2, 4]], punteros: { a: 2, b: 4 }, tabla: tablaMatriz(SENDEROS, { pesos: MINUTOS, on: [[2, 4], [4, 2]] }) }),
      codigo: ['matriz[a][b] = 1;'],
      pseudo: [3],
    },
    {
      titulo: '¿Cuál conviene?',
      texto: ['En una red con un millón de personas y 200 amigos cada una, la matriz necesita un billón de casillas (10<sup>12</sup>) y las listas, 200 millones. Casi todos los grafos reales tienen pocas aristas, y por eso las secciones que siguen usan listas.'],
      tabla: [['', 'Matriz', 'Listas'], ['Memoria', 'O(V²)', 'O(V + E)'], ['hayArista', 'O(1)', 'O(grado)'], ['Recorrer vecinos', 'O(V)', 'O(grado)'], ['Conviene si', 'Hay muchas aristas', 'Hay pocas aristas']],
      estado: campus(8, { tabla: tablaListas(listasDe(SENDEROS)) }),
      codigo: ['public class GrafoMatriz implements Grafo {', 'public class GrafoListas implements Grafo {'],
      pseudo: [1, 8],
    },
  ],
  preguntas: [
    {
      texto: 'Un grafo no dirigido tiene 10 vértices y 12 aristas, sin lazos. ¿Cuántos unos hay en su matriz de adyacencia?',
      opciones: ['12', '24', '100', '22'],
      correcta: 1,
      porque: 'Cada arista se anota dos veces, una por sentido. Con 10 vértices hay 100 casillas y 76 quedan en cero.',
    },
    {
      texto: 'En la matriz de un grafo dirigido, ¿qué cuenta la suma de la columna 5?',
      opciones: ['Las aristas que salen de 5', 'Las aristas que llegan a 5', 'Todas las aristas del grafo', 'Los vértices a los que se llega desde 5'],
      correcta: 1,
      porque: 'La casilla [a][5] vale 1 si hay una flecha de a hacia 5. La fila 5 cuenta las que salen.',
    },
    {
      texto: 'Una red vial tiene 5000 cruces, y cada uno se conecta con 3 o 4 más. El programa pide todo el tiempo los vecinos de un cruce. ¿Qué conviene?',
      opciones: ['Matriz, porque hayArista cuesta O(1)', 'Matriz, porque ocupa menos', 'Listas, porque solo guardan y recorren los vecinos que existen', 'Da igual: las dos cuestan O(V)'],
      correcta: 2,
      porque: 'Con la matriz, cada consulta revisaría 5000 casillas para hallar 3 o 4 vecinos, y habría 25 millones de casillas.',
    },
  ],
};
