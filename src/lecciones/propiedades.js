import { aEstado, crearMemoria } from '../practicas/memoria.js';
import { ejecutar } from '../motor/mini-java.js';
import { redirigir } from '../escenas/lista.js';

const RUTA = ['Portal', 'Terminal', 'Parque', 'Museo', 'Estadio'];
const ruta = (extra) => aEstado(crearMemoria({ forma: 'suelta', lista: RUTA, ...extra }));
const con = (estado, punteros, activo) => ({ ...estado, activo, punteros: { ...estado.punteros, ...punteros } });
const sana = ruta();
const conCiclo = ruta({ vuelveA: 'Parque' });

// Los tres estados de «unir» salen de ejecutar el mismo algoritmo hasta cierto punto.
const UNIR = [
  'Nodo<Integer> guia = new Nodo<>(0);', 'Nodo<Integer> fin = guia;',
  'fin.siguiente = a;', 'a = a.siguiente;', 'fin = fin.siguiente;',
  'fin.siguiente = b;', 'b = b.siguiente;', 'fin = fin.siguiente;',
];
function union(n) {
  const m = crearMemoria({ forma: 'suelta', lista: [5, 20, 35], otra: [10, 25, 40] });
  let previo;
  const pasos = ejecutar(UNIR.slice(0, n), m);
  for (let i = 0; i < n; i++) { if (i === n - 3) previo = aEstado(m); pasos.next(); }
  return { ...aEstado(m, { previo }), compania: 'horario' };
}
const unida = redirigir({ ...union(2), punteros: { cabeza: '5' } }, { '5.sig': '10', '10.sig': '20', '20.sig': '25', '25.sig': '35', '35.sig': '40', 'guía.sig': '5' });
unida.flechas = unida.flechas.map((f) => ({ ...f, nueva: false }));

const DOS_FILAS = { columnas: 4, filas: 2 };

export const propiedades = {
  id: 'propiedades',
  titulo: 'Otras propiedades',
  corto: 'Otras propiedades',
  escena: 'lista',
  rotulo: 'LISTA SIMPLE',
  columnas: 5,
  java: 'PropiedadesLista',
  pseudocodigo: [
    'medio(cabeza):',
    '    lento ← cabeza, rapido ← cabeza',
    '    mientras rapido pueda dar dos pasos:',
    '        lento avanza uno, rapido avanza dos',
    '    devolver lento',
    '',
    'tieneCiclo(cabeza):',
    '    lento ← cabeza, rapido ← cabeza',
    '    mientras rapido pueda dar dos pasos:',
    '        lento avanza uno, rapido avanza dos',
    '        si están en el mismo nodo: devolver verdadero',
    '    devolver falso',
    '',
    'unir(a, b):',
    '    guia ← nodo auxiliar, fin ← guia',
    '    mientras queden nodos en a y en b:',
    '        enganchar en fin el menor de los dos',
    '        avanzar esa lista y avanzar fin',
    '    enganchar en fin lo que sobre',
    '    devolver guia.siguiente',
  ],
  pasos: [
    {
      titulo: 'La parada del medio, en una pasada',
      texto: ['El relevo de conductores se hace a mitad de la ruta y nadie guardó cuántas paradas hay. Contar primero y volver después obliga a recorrer dos veces.'],
      estado: sana,
      codigo: ['public static <T> Nodo<T> medio(Nodo<T> cabeza) {'],
      pseudo: [1],
    },
    {
      titulo: 'Dos velocidades',
      texto: ['<code>rapido</code> avanza dos nodos por cada uno de <code>lento</code>. Tras una vuelta del ciclo, uno va por la Terminal y el otro por el Parque.'],
      estado: con(sana, { lento: 'Terminal', rapido: 'Parque' }),
      codigo: ['medio> lento = lento.siguiente;', 'medio> rapido = rapido.siguiente.siguiente;'],
      pseudo: [3, 4],
    },
    {
      titulo: 'Cuando uno llega, el otro va por la mitad',
      texto: ['<code>rapido</code> llegó al final y <code>lento</code> quedó en el Parque: O(n) en una sola pasada. Con cantidad par, este código devuelve el segundo de los dos centrales.'],
      estado: con(sana, { lento: 'Parque', rapido: 'Estadio' }, 'Parque'),
      codigo: ['medio> while (rapido != null && rapido.siguiente != null) {', 'medio> return lento;'],
      pseudo: [3, 5],
    },
    {
      titulo: 'Una ruta que nunca termina',
      texto: ['Por un error, el Estadio quedó apuntando al Parque. Cualquier recorrido hasta <code>null</code> se queda dando vueltas.'],
      estado: conCiclo,
      codigo: ['public static <T> boolean tieneCiclo(Nodo<T> cabeza) {'],
      pseudo: [7],
    },
    {
      titulo: 'Si hay ciclo, se encuentran',
      texto: ['Dentro del ciclo, <code>rapido</code> se acerca un nodo a <code>lento</code> en cada vuelta, así que no puede saltárselo. Aquí coinciden en el Museo.'],
      estado: con(conCiclo, { lento: 'Museo', rapido: 'Museo' }, 'Museo'),
      codigo: ['if (lento == rapido) {', 'return true;'],
      pseudo: [10, 11],
    },
    {
      titulo: 'Dos horarios, una sola lista',
      texto: ['Dos empresas comparten el paradero y cada una trae sus salidas ordenadas. <code>unir</code> crea un nodo <code>guia</code> para no tratar aparte el primer enganche.'],
      medidas: DOS_FILAS,
      estado: union(2),
      codigo: ['Nodo<Integer> guia = new Nodo<>(0);', 'Nodo<Integer> fin = guia;'],
      pseudo: [15],
    },
    {
      titulo: 'Siempre se engancha el menor',
      texto: ['Ya entraron 6:05 y 6:10. El 6:10 todavía arrastra su lista vieja, pero eso cambia en la próxima vuelta: <code>a</code> es menor que <code>b</code> y se engancha en <code>fin</code>.'],
      medidas: DOS_FILAS,
      estado: union(8),
      codigo: ['if (a.dato <= b.dato) {', 'unir> fin = fin.siguiente;'],
      pseudo: [16, 17, 18],
    },
    {
      titulo: 'Lo que sobra ya está ordenado',
      texto: ['Cuando una lista se acaba, el resto de la otra se engancha de una vez. Se hizo O(n + m) sin copiar ningún dato: solo cambiaron las flechas.'],
      medidas: DOS_FILAS,
      estado: unida && { ...unida, compania: 'horario' },
      codigo: ['if (a != null) {', 'return guia.siguiente;'],
      pseudo: [19, 20],
    },
  ],
  preguntas: [
    {
      texto: 'En una lista de 6 nodos numerados del 1 al 6, ¿cuál devuelve medio?',
      opciones: ['El 3', 'El 4', 'El 5', 'null'],
      correcta: 1,
      porque: 'rapido pasa por 1, 3, 5 y null, mientras lento pasa por 1, 2, 3 y 4.',
    },
    {
      texto: '¿Por qué tieneCiclo compara lento == rapido y no lento.dato.equals(rapido.dato)?',
      opciones: ['Porque == es más rápido', 'Porque dos nodos distintos pueden guardar el mismo dato', 'Porque equals no funciona con genéricos', 'Da lo mismo'],
      correcta: 1,
      porque: 'Un ciclo es volver al mismo nodo. Con datos repetidos, comparar datos daría verdadero en una lista sin ciclo.',
    },
    {
      texto: 'Unes una lista de n nodos con otra de m. ¿Cuánta memoria extra usa unir?',
      opciones: ['O(1)', 'O(n)', 'O(m)', 'O(n + m)'],
      correcta: 0,
      porque: 'Solo crea el nodo guía y dos referencias. Los nodos del resultado son los mismos de las listas originales.',
    },
  ],
};
