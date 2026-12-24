import { mitades, monton } from '../escenas/monticulo.js';

const LLEGAN = [42, 75, 60, 88, 51, 93];
const LISTAS = [[12, 40, 71], [18, 25, 90], [33, 52, 64]];
const FLUJO = [50, 20, 70, 40, 60, 80];

const llegan = (datos, usados) => ({ compania: 'entrada', entrada: [{ datos, usados, ultimo: datos[usados - 1] }] });
const listas = (usados, ultimo) => ({ compania: 'entrada', entrada: LISTAS.map((datos, i) => ({ datos, usados: usados[i], ultimo: datos.includes(ultimo) ? ultimo : undefined })) });

export const problemas = {
  id: 'problemas',
  titulo: 'Otros problemas',
  corto: 'Otros problemas',
  escena: 'monticulo',
  compania: 'entrada',
  java: ['ProblemasMonticulo', 'Mediana'],
  pseudocodigo: [
    'mayores(datos, k):',
    '    mejores ← montículo de mínimos vacío',
    '    para cada dato:',
    '        agregarlo a mejores',
    '        si hay más de k: sacar el menor',
    '    devolver mejores',
    '',
    'unir(listas):',
    '    frentes ← montículo de mínimos con el primero de cada lista',
    '    mientras haya frentes:',
    '        menor ← sacar de frentes',
    '        añadir menor a la salida',
    '        si su lista tiene otro: agregarlo a frentes',
    '',
    'agregar(dato), para la mediana:',
    '    pasar dato por menores y llevar su mayor a mayores',
    '    si mayores tiene más: devolver su menor a menores',
    '',
    'mediana():',
    '    si menores tiene uno más: su raíz',
    '    si no: el promedio de las dos raíces',
  ],
  pasos: [
    {
      titulo: 'La señal: el mejor, una y otra vez',
      texto: ['Conviene un montículo cuando se necesita <strong>el menor o el mayor muchas veces, mientras los datos cambian</strong>. Si se necesita una sola vez, basta un recorrido. Desde aquí se usa <code>PriorityQueue</code>, con el menor en la casilla 0.'],
      estado: monton([42, 75, 60], { menor: true, activo: 42, ...llegan(LLEGAN, 3) }),
      codigo: ['public class ProblemasMonticulo {'],
      pseudo: [],
    },
    {
      titulo: 'mayores: guardar solo k',
      texto: ['Llegan puntajes y se quieren los tres más altos. Se guardan tres, con <strong>el menor de ellos en la raíz</strong>: es el primero que saldría si aparece uno mejor.'],
      estado: monton([42, 75, 60, 88], { menor: true, activo: 88, ...llegan(LLEGAN, 4), vars: { k: 3, dato: 88 } }),
      codigo: ['mejores.add(dato);', 'if (mejores.size() > k) {'],
      pseudo: [4, 5],
    },
    {
      titulo: 'mayores: sale el menor',
      texto: ['Con el 88 hay cuatro, así que sale el 42. Después el 51 entrará y saldrá enseguida. Cada dato cuesta O(log k), sin importar cuántos hayan llegado antes.'],
      estado: monton([60, 75, 88], { menor: true, activo: 88, ...llegan(LLEGAN, 4), vars: { k: 3, dato: 88 } }),
      codigo: ['mejores.poll();'],
      pseudo: [5],
    },
    {
      titulo: 'unir: el primero de cada lista',
      texto: ['Tres listas ya ordenadas. El menor de todos tiene que ser uno de los tres primeros, así que el montículo guarda solo esos.'],
      estado: monton([12, 18, 33], { menor: true, activo: 12, ...listas([1, 1, 1]), salida: [] }),
      codigo: ['frentes.add(new Frente(listas[i][0], i, 0));'],
      pseudo: [9],
    },
    {
      titulo: 'unir: sale uno y entra su siguiente',
      texto: ['Sale el 12 y entra el 40, que lo seguía en su lista. Nunca hay más de k datos en el montículo: unir n datos cuesta O(n log k).'],
      estado: monton([18, 33, 40], { menor: true, activo: 40, ...listas([2, 1, 1], 12), salida: [12] }),
      codigo: ['Frente menor = frentes.poll();', 'salida.add(menor.dato);', 'frentes.add(new Frente(listas[menor.lista][sigue], menor.lista, sigue));'],
      pseudo: [11, 12, 13],
    },
    {
      titulo: 'mediana: una raíz por cada mitad',
      texto: ['La mitad de los datos más bajos va en un montículo de máximos y la otra mitad, en uno de mínimos. Las dos raíces son los datos del medio.'],
      estado: mitades([40, 20], [50, 70], { activo: [40, 50], ...llegan(FLUJO, 4), vars: { 'mediana()': 45 } }),
      codigo: ['private final PriorityQueue<Integer> menores = new PriorityQueue<>(Collections.reverseOrder());', 'private final PriorityQueue<Integer> mayores = new PriorityQueue<>();', 'return (menores.peek() + mayores.peek()) / 2.0;'],
      pseudo: [21],
    },
    {
      titulo: 'mediana: mantener las mitades parejas',
      texto: ['Llega el 60. Pasa por <code>menores</code>, sale por arriba hacia <code>mayores</code>, y el menor de esa mitad, el 50, regresa. Agregar cuesta O(log n) y leer la mediana, O(1).'],
      estado: mitades([50, 20, 40], [60, 70], { activo: [60, 50], ...llegan(FLUJO, 5), vars: { 'mediana()': 50 } }),
      codigo: ['menores.add(dato);', 'mayores.add(menores.poll());', 'menores.add(mayores.poll());'],
      pseudo: [16, 17],
    },
    {
      titulo: 'Resumen: dónde aparece un montículo',
      texto: ['En todos se repite lo mismo: sacar el mejor, hacer algo con él y agregar lo que resulte.'],
      tabla: [
        ['Problema', 'Qué guarda el montículo', 'Costo'],
        ['Los k mayores o menores', 'Los k mejores hasta ahora, con el peor en la raíz', 'O(n log k)'],
        ['Unir k listas ordenadas', 'El primero de cada lista', 'O(n log k)'],
        ['Mediana de datos que llegan', 'Dos montículos, uno por mitad', 'O(log n) por dato'],
        ['Camino más corto (Dijkstra)', 'Los nodos por visitar, según su distancia', 'O((V + E) log V)'],
        ['Compresión de Huffman', 'Los árboles por unir, según su frecuencia', 'O(n log n)'],
        ['Turnos y simulación de eventos', 'Lo pendiente, según su hora o prioridad', 'O(log n) por evento'],
      ],
      estado: monton([75, 93, 88], { menor: true, activo: 75, ...llegan(LLEGAN, 6), vars: { k: 3 } }),
      codigo: [],
      pseudo: [],
    },
    {
      titulo: 'Cuándo no es la mejor opción',
      texto: ['Un montículo solo conoce a su primero. Para otras preguntas conviene otra estructura del libro.'],
      tabla: [
        ['Si se necesita…', 'Conviene'],
        ['Saber si un dato está', 'Tabla hash (2.4)'],
        ['Recorrer en orden o buscar el siguiente', 'Árbol AVL (4.7)'],
        ['Respetar el orden de llegada', 'Cola (3.2)'],
        ['El mayor una sola vez', 'Un recorrido, O(n)'],
      ],
      estado: monton([75, 93, 88], { menor: true, ...llegan(LLEGAN, 6), vars: { k: 3 } }),
      codigo: [],
      pseudo: [],
    },
  ],
  preguntas: [
    {
      texto: 'Para guardar los 10 puntajes más altos de un millón, ¿qué montículo se usa?',
      opciones: ['De máximos, con el millón', 'De mínimos, con 10', 'De máximos, con 10', 'De mínimos, con el millón'],
      correcta: 1,
      porque: 'Hay que saber cuál de los 10 sale cuando llega uno mejor: el menor de ellos, que debe estar en la raíz.',
    },
    {
      texto: 'Después de agregar 9 datos con agregar() de Mediana, ¿cuántos hay en menores?',
      opciones: ['4', '5', '9', 'Depende de los datos'],
      correcta: 1,
      porque: 'menores tiene los mismos que mayores o uno más. Con 9 datos quedan 5 y 4, y la mediana es la raíz de menores.',
    },
    {
      texto: 'Huffman une siempre los dos árboles de menor frecuencia. Con frecuencias 5, 9, 12 y 13, ¿qué hay en el montículo después de la primera unión?',
      opciones: ['12, 13 y 14', '5, 9 y 25', '14 y 25', '9, 12 y 18'],
      correcta: 0,
      porque: 'Salen 5 y 9, y entra un árbol con la suma, 14. Eso se repite hasta que queda uno solo.',
    },
  ],
};
