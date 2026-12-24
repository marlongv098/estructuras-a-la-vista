import { monton } from '../escenas/monticulo.js';

export const LLEGADA = [20, 50, 30, 80, 40, 70, 60];
export const MONTON = [80, 50, 70, 20, 40, 30, 60];

export const monticulo = {
  id: 'monticulo',
  titulo: 'Construir un montículo binario',
  corto: 'Construir un montículo',
  escena: 'monticulo',
  java: 'MonticuloBinario',
  pseudocodigo: [
    'construir(datos):',
    '    para i desde el último padre hasta 0:',
    '        hundir(datos, n, i)',
    '',
    'hundir(datos, n, i):',
    '    mientras i tenga algún hijo:',
    '        hijo ← casilla del mayor de sus hijos',
    '        si datos[i] ≥ datos[hijo]: terminar',
    '        cambiar datos[i] con datos[hijo]',
    '        i ← hijo',
  ],
  pasos: [
    {
      titulo: 'Urgencias: el puntaje más alto, arriba',
      texto: ['Cada número es el puntaje de urgencia de un paciente. En un <strong>montículo de máximos</strong>, cada padre es mayor o igual que sus hijos. Entre hermanos no hay ningún orden.'],
      estado: monton(MONTON, { activo: 80 }),
      codigo: ['public class MonticuloBinario {'],
      pseudo: [],
    },
    {
      titulo: 'El árbol es un arreglo',
      texto: ['Los niveles se llenan de izquierda a derecha, sin huecos, y por eso no hacen falta referencias. Los hijos de <code>i</code> están en <code>2i + 1</code> y <code>2i + 2</code>; su padre, en <code>(i − 1) / 2</code>.'],
      estado: monton(MONTON, { activo: [50, 20, 40], via: [20, 40], punteros: { i: 50 } }),
      codigo: ['int hijo = 2 * i + 1;', 'if (hijo + 1 < n && datos[hijo + 1] > datos[hijo]) {'],
      pseudo: [6, 7],
    },
    {
      titulo: 'Los pacientes, como llegaron',
      texto: ['Este arreglo todavía no es un montículo. En rojo están las casillas con un puntaje mayor que el de su padre.'],
      estado: monton(LLEGADA),
      codigo: ['public static void construir(int[] datos) {'],
      pseudo: [1],
    },
    {
      titulo: 'construir: empezar en el último padre',
      texto: ['Las casillas 3 a 6 son hojas: ya son montículos de un solo dato. El último padre está en <code>n / 2 − 1</code>, la casilla 2, y desde ahí se retrocede.'],
      estado: monton(LLEGADA, { activo: 30, punteros: { i: 30 } }),
      codigo: ['for (int i = datos.length / 2 - 1; i >= 0; i--) {', 'hundir(datos, datos.length, i);'],
      pseudo: [2, 3],
    },
    {
      titulo: 'hundir: elegir al mayor de los hijos',
      texto: ['Los hijos del 30 son 70 y 60. Debe subir el 70: si subiera el 60, quedaría como padre de uno mayor.'],
      estado: monton(LLEGADA, { activo: [30, 70], punteros: { i: 30, hijo: 70 } }),
      codigo: ['if (hijo + 1 < n && datos[hijo + 1] > datos[hijo]) {', 'hijo++;', 'if (datos[i] >= datos[hijo]) {'],
      pseudo: [7, 8],
    },
    {
      titulo: 'hundir: cambiar de lugar',
      texto: ['El 70 sube y el 30 baja a la casilla 5. Allí no tiene hijos, y termina. El subárbol de la casilla 2 ya es un montículo.'],
      estado: monton([20, 50, 70, 80, 40, 30, 60], { activo: [70, 30], via: [30], punteros: { i: 30 } }),
      codigo: ['hundir> cambiar(datos, i, hijo);', 'i = hijo;'],
      pseudo: [9, 10],
    },
    {
      titulo: 'construir: la casilla 1',
      texto: ['El 80 supera al 50 y sube. Ahora los dos hijos de la raíz son montículos y solo falta acomodar el 20.'],
      estado: monton([20, 80, 70, 50, 40, 30, 60], { activo: [80, 50], via: [50], punteros: { i: 50 } }),
      codigo: ['for (int i = datos.length / 2 - 1; i >= 0; i--) {', 'hundir(datos, datos.length, i);'],
      pseudo: [2, 3],
    },
    {
      titulo: 'construir: la raíz baja dos niveles',
      texto: ['Sube el 80, luego sube el 50, y el 20 termina en la casilla 3. En cada nivel hay como mucho un cambio: <code>hundir</code> cuesta O(log n).'],
      estado: monton(MONTON, { activo: [80, 50, 20], via: [50, 20], punteros: { i: 20 } }),
      codigo: ['while (hijo < n) {', 'hundir> cambiar(datos, i, hijo);', 'i = hijo;', 'hijo = 2 * i + 1;'],
      pseudo: [6, 9, 10],
    },
    {
      titulo: 'Construir cuesta O(n), no O(n log n)',
      texto: ['Casi todos los nodos están abajo y tienen poco camino por recorrer: la mitad son hojas y no baja, un cuarto baja un nivel como mucho. Sumando todo, hay menos de n cambios.'],
      estado: monton(MONTON),
      codigo: ['public static void construir(int[] datos) {', 'public static void hundir(int[] datos, int n, int i) {'],
      pseudo: [1, 5],
    },
  ],
  preguntas: [
    {
      texto: '¿Cuál de estos arreglos es un montículo de máximos?',
      opciones: ['90, 40, 80, 50, 30, 70', '90, 60, 80, 50, 30, 70', '90, 80, 60, 50, 30, 70', '30, 50, 60, 70, 80, 90'],
      correcta: 1,
      porque: 'Se compara cada casilla con su padre. En los demás hay un hijo mayor: 50 bajo 40, 70 bajo 60, y 50 bajo 30.',
    },
    {
      texto: 'En un montículo de máximos con datos distintos, ¿dónde puede estar el menor?',
      opciones: ['Siempre en la última casilla', 'En cualquier hoja', 'En cualquier casilla', 'Siempre en el último nivel'],
      correcta: 1,
      porque: 'Si tuviera un hijo, ese hijo sería mayor que su padre. Buscarlo cuesta O(n), porque la mitad de los nodos son hojas.',
    },
    {
      texto: '¿Qué pasa si construir recorre los padres desde la casilla 0 hacia adelante?',
      opciones: ['Funciona igual', 'Funciona, pero cuesta O(n log n)', 'Un dato grande que está abajo puede no llegar hasta la raíz', 'Se sale del arreglo'],
      correcta: 2,
      porque: 'hundir supone que los dos lados ya son montículos. Con 20, 50, 30, 80, 40, 70, 60 la raíz quedaría en 50.',
    },
  ],
};
