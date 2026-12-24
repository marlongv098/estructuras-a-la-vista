import { monton } from '../escenas/monticulo.js';
import { MONTON } from './monticulo.js';

const CON_90 = [...MONTON, 90];
const LISTO_90 = [90, 80, 70, 50, 40, 30, 60, 20];
const BAJA_20 = [20, 80, 70, 50, 40, 30, 60];

export const prioridad = {
  id: 'prioridad',
  titulo: 'Colas de prioridad',
  corto: 'Colas de prioridad',
  escena: 'monticulo',
  java: 'ColaPrioridad',
  filas: 4,
  pseudocodigo: [
    'verPrimero():',
    '    si tamaño = 0: error "cola vacía"',
    '    devolver datos[0]',
    '',
    'agregar(puntaje):',
    '    datos[tamaño] ← puntaje',
    '    tamaño ← tamaño + 1',
    '    subir(tamaño − 1)',
    '',
    'sacar():',
    '    primero ← verPrimero()',
    '    tamaño ← tamaño − 1',
    '    datos[0] ← datos[tamaño]',
    '    hundir(0)',
    '    devolver primero',
    '',
    'subir(i):',
    '    mientras i > 0 y datos[i] > datos[padre]:',
    '        cambiar datos[i] con datos[padre]',
    '        i ← padre',
  ],
  pasos: [
    {
      titulo: 'No sale quien llegó primero',
      texto: ['En la cola de 3.2 importaba el turno. En urgencias sale el puntaje más alto, sin importar cuándo llegó. El montículo lo tiene siempre en la casilla 0: verlo cuesta O(1).'],
      estado: monton(MONTON, { activo: 80, vars: { tamano: 7 } }),
      codigo: ['return datos[0];'],
      pseudo: [3],
    },
    {
      titulo: 'agregar: en la primera casilla libre',
      texto: ['Llega un paciente con 90. Entra al final del arreglo para no dejar huecos, y así el árbol conserva su forma. Pero su padre es 20: la regla se rompió.'],
      estado: monton(CON_90, { activo: 90, vars: { tamano: 8 } }),
      codigo: ['datos[tamano] = puntaje;', 'tamano++;', 'subir(tamano - 1);'],
      pseudo: [6, 7, 8],
    },
    {
      titulo: 'agregar: subir un nivel',
      texto: ['90 es mayor que 20 y cambian de lugar. Solo se compara con el padre; el hermano ya era menor que él.'],
      estado: monton([80, 50, 70, 90, 40, 30, 60, 20], { activo: [90, 20], via: [20], punteros: { i: 90 }, vars: { tamano: 8 } }),
      codigo: ['while (i > 0 && datos[i] > datos[padre]) {', 'cambiar(i, padre);', 'i = padre;'],
      pseudo: [18, 19, 20],
    },
    {
      titulo: 'agregar: hasta donde haga falta',
      texto: ['Pasa también al 50 y al 80, y llega a la raíz. En el peor caso recorre toda la altura: O(log n). Un puntaje bajo se habría quedado donde entró.'],
      estado: monton(LISTO_90, { activo: 90, via: [80, 50, 20], punteros: { i: 90 }, vars: { tamano: 8 } }),
      codigo: ['while (i > 0 && datos[i] > datos[padre]) {'],
      pseudo: [18],
    },
    {
      titulo: 'sacar: el último pasa a la raíz',
      texto: ['Se atiende al 90. Para no dejar un hueco en la casilla 0, allí va el último dato, el 20. La forma es correcta otra vez, pero el orden no.'],
      estado: monton(BAJA_20, { activo: 20, punteros: { i: 20 }, vars: { tamano: 7, primero: 90 } }),
      codigo: ['int primero = verPrimero();', 'tamano--;', 'datos[0] = datos[tamano];'],
      pseudo: [11, 12, 13],
    },
    {
      titulo: 'sacar: hundir la raíz',
      texto: ['Es el mismo <code>hundir</code> de 5.1. Suben 80 y 50, y el 20 baja a la casilla 3. El próximo en atenderse ya está en la casilla 0.'],
      estado: monton(MONTON, { activo: [80, 50, 20], via: [50, 20], punteros: { i: 20 }, vars: { tamano: 7, primero: 90 } }),
      codigo: ['hundir(0);', 'return primero;'],
      pseudo: [14, 15],
    },
    {
      titulo: 'Por qué no usar una lista',
      texto: ['Una lista ordenada saca rápido, pero agrega lento; sin ordenar ocurre lo contrario. El montículo reparte el trabajo: no ordena todo, solo asegura cuál es el primero.'],
      tabla: [
        ['Estructura', 'agregar', 'sacar'],
        ['Lista sin orden', 'O(1)', 'O(n)'],
        ['Lista ordenada', 'O(n)', 'O(1)'],
        ['Montículo', 'O(log n)', 'O(log n)'],
      ],
      estado: monton(MONTON, { vars: { tamano: 7 } }),
      codigo: ['public void agregar(int puntaje) {', 'public int sacar() {'],
      pseudo: [5, 10],
    },
    {
      titulo: 'Vaciarla da los datos en orden',
      texto: ['Salió el 80 y sigue el 70. Si se llama a <code>sacar()</code> hasta vaciarla, los puntajes salen de mayor a menor. Esa idea es la base de Heapsort, en 5.3.'],
      estado: monton([70, 50, 60, 20, 40, 30], { activo: 70, vars: { tamano: 6, primero: 80 } }),
      codigo: ['public int sacar() {'],
      pseudo: [10],
    },
    {
      titulo: 'En Java: PriorityQueue',
      texto: ['Tiene los mismos métodos con otros nombres: <code>add</code>, <code>poll</code> y <code>peek</code>. <strong>Cuidado:</strong> pone primero al menor. Para que salga el mayor se crea con <code>new PriorityQueue&lt;&gt;(Collections.reverseOrder())</code>.'],
      estado: monton([20, 40, 30, 80, 50, 70, 60], { menor: true, activo: 20, vars: { tamano: 7 } }),
      codigo: [],
      pseudo: [],
    },
  ],
  preguntas: [
    {
      texto: 'Recorres con un for las casillas de un montículo de máximos. ¿En qué orden salen los datos?',
      opciones: ['De mayor a menor', 'En orden de llegada', 'El mayor primero y los demás sin un orden garantizado', 'De menor a mayor'],
      correcta: 2,
      porque: 'La regla solo compara a cada padre con sus hijos. Para obtenerlos en orden hay que sacarlos uno por uno.',
    },
    {
      texto: 'Agregas 10, 20, 30, 40, 50, 60 y 70, en ese orden, a una cola de prioridad vacía. ¿Cuántos cambios de lugar hay en total?',
      opciones: ['0', '6', '10', '21'],
      correcta: 2,
      porque: 'Cada uno es el mayor hasta ese momento y sube a la raíz: 0 + 1 + 1 + 2 + 2 + 2 + 2 = 10.',
    },
    {
      texto: '¿Cuánto cuesta saber si un paciente con puntaje 35 está en el montículo?',
      opciones: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
      correcta: 2,
      porque: 'A diferencia de un árbol de búsqueda, no se puede descartar un lado: podría estar en cualquiera de los dos.',
    },
  ],
};
