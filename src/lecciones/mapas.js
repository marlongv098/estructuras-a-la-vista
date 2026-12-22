import { encadenada } from '../escenas/tabla.js';

const marcar = (tabla, prefijo) => ({ ...tabla, casillas: tabla.casillas.map((c) => c.map((x) => ({ ...x, id: `${prefijo} ${x.clave}` }))) });
/** Las dos tablas de la biblioteca: quién vino y cuántos préstamos lleva. */
const dos = (vinieron, prestamos, mas = {}) => ({
  tablas: [
    marcar(encadenada('ASISTENCIA', 7, vinieron, { largo: 2, alInicio: true }), 'asistencia'),
    marcar(encadenada('PRÉSTAMOS', 7, Object.keys(prestamos).map(Number), { largo: 2, alInicio: true, valores: prestamos }), 'prestamos'),
  ],
  vars: { 'asistencia.size()': vinieron.length, 'prestamos.size()': Object.keys(prestamos).length },
  ...mas,
});

export const mapas = {
  id: 'mapas',
  titulo: 'Conjuntos y mapas',
  corto: 'Conjuntos y mapas',
  escena: 'tabla',
  compania: 'cuaderno',
  java: ['MapaHash', 'ConjuntoHash'],
  pseudocodigo: [
    'Mapa',
    'put(clave, valor):',
    '    buscar la clave en la cadena de su casilla',
    '    si está: reemplazar su valor y terminar',
    '    si no: poner un nodo con clave y valor al inicio',
    'get(clave):',
    '    buscar la clave en la cadena de su casilla',
    '    si no está: devolver nada',
    '    devolver su valor',
    'getOrDefault(clave, otro):',
    '    devolver el valor de la clave, u otro si no está',
    '',
    'Conjunto',
    'add(dato):',
    '    si ya está: devolver falso',
    '    mapa.put(dato, verdadero)',
    '    devolver verdadero',
    'contains(dato):',
    '    devolver si el mapa tiene esa clave',
  ],
  pasos: [
    {
      titulo: 'Dos preguntas de la biblioteca',
      texto: ['¿Quién vino hoy, sin repetir? ¿Cuántos préstamos lleva cada uno? La primera pide un <strong>conjunto</strong>, solo con claves. La segunda, un <strong>mapa</strong>, con un valor por clave.'],
      estado: dos([], {}),
      codigo: ['public class MapaHash<K, V> {', 'public class ConjuntoHash<T> {'],
      pseudo: [1, 13],
    },
    {
      titulo: 'add: anotar una llegada',
      texto: ['Entran los usuarios 15 y 24. El conjunto usa la misma tabla con cadenas de las secciones anteriores.'],
      estado: dos([15, 24], {}, { activo: 'asistencia 24', mira: [[0, 3]] }),
      codigo: ['add> mapa.put(dato, true);', 'add> return true;'],
      pseudo: [16, 17],
    },
    {
      titulo: 'add: quien ya estaba no se repite',
      texto: ['El 24 sale a almorzar y vuelve a entrar. <code>add</code> lo encuentra, devuelve <code>false</code> y no cambia nada.'],
      estado: dos([15, 24], {}, { activo: 'asistencia 24', mira: [[0, 3]] }),
      codigo: ['add> if (contains(dato)) {', 'add> return false;'],
      pseudo: [15],
    },
    {
      titulo: 'put: una clave con su valor',
      texto: ['El 24 se lleva su primer libro. El nodo guarda la clave en el frente y el valor en la parte de color. La casilla depende solo de la clave.'],
      estado: dos([15, 24], { 24: 1 }, { activo: 'prestamos 24', mira: [[1, 3]] }),
      codigo: ['put> int i = indice(clave);', 'put> Nodo<K, V> nuevo = new Nodo<>(clave, valor);', 'put> casillas[i] = nuevo;'],
      pseudo: [5],
    },
    {
      titulo: 'put: contar es leer, sumar y guardar',
      texto: ['Con el segundo libro, <code>put(24, getOrDefault(24, 0) + 1)</code> cambia el 1 por un 2. No aparece otro nodo: una clave tiene un solo valor.'],
      estado: dos([15, 24], { 24: 2 }, { activo: 'prestamos 24', mira: [[1, 3]] }),
      codigo: ['put> actual.valor = valor;', 'getOrDefault> V valor = get(clave);'],
      pseudo: [4, 11],
    },
    {
      titulo: 'get: comparar claves con equals',
      texto: ['Los usuarios 15 y 36 comparten la casilla 1. <code>get(15)</code> pasa por el 36, compara las claves con <code>equals</code> y sigue hasta el 15.'],
      estado: dos([15, 24, 36], { 15: 4, 24: 2, 36: 1 }, { activo: 'prestamos 15', mira: [[1, 1]], punteros: { actual: 'prestamos 15' } }),
      codigo: ['get> while (actual != null && !actual.clave.equals(clave)) {', 'get> return actual.valor;'],
      pseudo: [7, 9],
    },
    {
      titulo: 'get: null y cero no son lo mismo',
      texto: ['El 40 nunca ha pedido un libro: <code>get(40)</code> devuelve <code>null</code>. Sumarle 1 a ese <code>null</code> lanza una excepción; por eso el conteo usa <code>getOrDefault</code>.'],
      estado: dos([15, 24, 36], { 15: 4, 24: 2, 36: 1 }, { mira: [[1, 5]] }),
      codigo: ['get> if (actual == null) {', 'get> return null;', 'getOrDefault> return otro;'],
      pseudo: [8, 11],
    },
    {
      titulo: 'indice: cualquier objeto puede ser clave',
      texto: ['<code>hashCode</code> convierte la clave en un número y <code>equals</code> decide si es la misma. Si dos claves son iguales, su <code>hashCode</code> debe ser igual; si no, se buscarían en casillas distintas.'],
      estado: dos([15, 24, 36], { 15: 4, 24: 2, 36: 1 }),
      codigo: ['indice> return Math.floorMod(clave.hashCode(), casillas.length);'],
      pseudo: [],
    },
    {
      titulo: 'Un conjunto es un mapa sin valores',
      texto: ['<code>ConjuntoHash</code> usa por dentro un mapa y no mira los valores; <code>HashSet</code> de Java hace lo mismo. Con buen reparto, <code>add</code>, <code>put</code> y <code>get</code> cuestan O(1).'],
      estado: dos([15, 24, 36], { 15: 4, 24: 2, 36: 1 }),
      codigo: ['private final MapaHash<T, Boolean> mapa;', 'contains> return mapa.get(dato) != null;'],
      pseudo: [19],
    },
  ],
  preguntas: [
    {
      texto: 'Partes de un mapa vacío y ejecutas put(8, 1), put(15, 1), put(8, 5). ¿Qué devuelven size() y get(8)?',
      opciones: ['3 y 5', '2 y 5', '2 y 1', '2 y 6'],
      correcta: 1,
      porque: 'El segundo put(8, …) reemplaza el valor de una clave que ya existía. Quedan dos claves y el valor de 8 es 5.',
    },
    {
      texto: 'Quieres saber si en una lista de un millón de códigos hay alguno repetido. ¿Qué haces?',
      opciones: ['Comparar cada código con todos los demás', 'Agregarlos a un conjunto y parar cuando add devuelva false', 'Guardarlos en una lista enlazada', 'Sumarlos todos'],
      correcta: 1,
      porque: 'Cada add cuesta O(1) en promedio, así que el total es O(n). Comparar todos contra todos es O(n²).',
    },
    {
      texto: 'Una clase Usuario define equals por código, pero no define hashCode. ¿Qué puede pasar al usarla como clave?',
      opciones: ['No compila', 'Todos los usuarios quedan en la misma casilla', 'Dos usuarios iguales pueden ir a casillas distintas y get no encuentra la clave', 'Los valores se reemplazan solos'],
      correcta: 2,
      porque: 'El hashCode heredado de Object suele ser distinto para cada objeto. La búsqueda mira otra casilla y nunca llega a comparar con equals.',
    },
  ],
};
