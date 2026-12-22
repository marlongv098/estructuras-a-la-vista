import { directa } from '../escenas/tabla.js';

const con = (claves, mas = {}) => ({ tablas: [directa('TABLA HASH', 7, claves)], ...mas });
const TRES = [15, 24, 40];
const CUATRO = [...TRES, 53];

export const tablaHash = {
  id: 'tabla',
  titulo: 'Tabla hash',
  corto: 'Tabla hash',
  escena: 'tabla',
  java: 'TablaSimple',
  pseudocodigo: [
    'indice(codigo):',
    '    devolver el residuo positivo de codigo entre la capacidad',
    '',
    'agregar(codigo):',
    '    i ← indice(codigo)',
    '    si la casilla i está libre: guardar ahí el codigo',
    '    devolver si en la casilla i está el codigo',
    '',
    'contiene(codigo):',
    '    i ← indice(codigo)',
    '    devolver si la casilla i está ocupada por el codigo',
    '',
    'quitar(codigo):',
    '    si no contiene el codigo: devolver falso',
    '    vaciar su casilla',
    '    devolver verdadero',
  ],
  pasos: [
    {
      titulo: 'Un casillero sin buscarlo',
      texto: ['La biblioteca presta siete casilleros. En lugar de revisarlos uno por uno, el código de cada usuario dice a cuál ir.'],
      estado: con(TRES),
      codigo: ['private final Integer[] casillas;'],
      pseudo: [],
    },
    {
      titulo: 'indice: del código a la casilla',
      texto: ['Llega el usuario 53. Al dividirlo entre 7 quedan 4, así que le toca la casilla 4. El residuo siempre cae entre 0 y 6.'],
      estado: con(TRES, { fuera: { clave: 53, en: [0, 4] }, cuenta: { texto: '53 % 7 = 4', en: [0, 4] }, activo: 53, mira: [[0, 4]], vars: { codigo: 53, i: 4 } }),
      codigo: ['indice> return Math.floorMod(codigo, casillas.length);'],
      pseudo: [2],
    },
    {
      titulo: 'agregar: guardar en su casilla',
      texto: ['La casilla 4 está libre y ahí se guarda. No importa cuántos códigos haya: se calcula una vez y se mira una casilla.'],
      estado: con(CUATRO, { activo: 53, mira: [[0, 4]], vars: { codigo: 53, i: 4 } }),
      codigo: ['agregar> if (casillas[i] == null) {', 'agregar> casillas[i] = codigo;', 'agregar> tamano++;'],
      pseudo: [6],
    },
    {
      titulo: 'contiene: ir directo',
      texto: ['¿El 24 tiene casillero? <code>24 % 7</code> es 3 y en la casilla 3 está el 24. Las otras seis ni se miran.'],
      estado: con(CUATRO, { activo: 24, cuenta: { texto: '24 % 7 = 3', en: [0, 3] }, mira: [[0, 3]], vars: { codigo: 24, i: 3 } }),
      codigo: ['contiene> int i = indice(codigo);', 'contiene> return casillas[i] != null && casillas[i] == codigo;'],
      pseudo: [10, 11],
    },
    {
      titulo: 'contiene: una casilla libre también responde',
      texto: ['Al 21 le toca la casilla 0, que está libre. Si estuviera en la tabla, estaría ahí: la respuesta es <code>false</code> sin buscar más.'],
      estado: con(CUATRO, { cuenta: { texto: '21 % 7 = 0', en: [0, 0] }, mira: [[0, 0]], vars: { codigo: 21, i: 0 } }),
      codigo: ['contiene> return casillas[i] != null && casillas[i] == codigo;'],
      pseudo: [11],
    },
    {
      titulo: 'contiene: comparar el código completo',
      texto: ['Al 36 le toca la casilla 1, pero ahí está el 15. Una casilla ocupada no basta: hay que comparar lo que guarda.'],
      estado: con(CUATRO, { activo: 15, cuenta: { texto: '36 % 7 = 1', en: [0, 1] }, mira: [[0, 1]], vars: { codigo: 36, i: 1 } }),
      codigo: ['contiene> return casillas[i] != null && casillas[i] == codigo;'],
      pseudo: [11],
    },
    {
      titulo: 'agregar: la casilla ya tiene dueño',
      texto: ['Si el 36 quiere entrar, choca con el 15. Esta versión lo rechaza aunque queden casillas libres. La próxima sección resuelve ese choque.'],
      estado: con(CUATRO, { fuera: { clave: 36, en: [0, 1] }, activo: 36, mira: [[0, 1]], vars: { codigo: 36, i: 1 } }),
      codigo: ['agregar> if (casillas[i] == null) {', 'agregar> return casillas[i] == codigo;'],
      pseudo: [6, 7],
    },
    {
      titulo: 'indice: cuidado con los negativos',
      texto: ['En Java, <code>-5 % 7</code> es <code>-5</code>, y esa casilla no existe. <code>Math.floorMod(-5, 7)</code> da 2. Importa porque el hash de un texto puede ser negativo.'],
      estado: con(CUATRO, { fuera: { clave: -5, en: [0, 2] }, cuenta: { texto: 'floorMod(-5, 7) = 2', en: [0, 2] }, activo: -5, mira: [[0, 2]], vars: { codigo: -5, i: 2 } }),
      codigo: ['indice> return Math.floorMod(codigo, casillas.length);'],
      pseudo: [2],
    },
    {
      titulo: 'Qué es barato y qué es caro',
      texto: ['Agregar, buscar y quitar miran una sola casilla: O(1). A cambio, los códigos no quedan en orden, y hallar el menor obliga a revisar todas.'],
      estado: con(CUATRO),
      codigo: ['public boolean agregar(int codigo) {', 'public boolean contiene(int codigo) {', 'public boolean quitar(int codigo) {'],
      pseudo: [4, 9, 13],
    },
  ],
  preguntas: [
    {
      texto: 'La tabla tiene 10 casillas. ¿Qué dos códigos chocan?',
      opciones: ['34 y 43', '27 y 72', '18 y 58', '40 y 41'],
      correcta: 2,
      porque: 'Con 10 casillas el índice es la última cifra. 18 y 58 terminan en 8, así que ambos van a la casilla 8.',
    },
    {
      texto: 'La casilla que le toca al código 44 está libre. ¿Qué sabes?',
      opciones: ['Que el 44 no está en la tabla', 'Que hay que revisar las demás casillas', 'Que la tabla está vacía', 'Que el 44 puede estar en la casilla siguiente'],
      correcta: 0,
      porque: 'En esta tabla un código solo puede estar en la casilla que indica su residuo. Si está libre, no está.',
    },
    {
      texto: '¿Para cuál tarea NO conviene una tabla hash?',
      opciones: ['Saber si un usuario está registrado', 'Quitar un código', 'Listar los códigos de menor a mayor', 'Registrar un código nuevo'],
      correcta: 2,
      porque: 'El residuo reparte los códigos sin respetar su orden. Para listarlos de menor a mayor habría que sacarlos y ordenarlos.',
    },
  ],
};
