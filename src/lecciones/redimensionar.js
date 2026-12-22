import { encadenada } from '../escenas/tabla.js';

const CINCO = [15, 36, 24, 40, 8];
const vieja = encadenada('VIEJAS', 7, CINCO, { alInicio: true });
/** Tablas a mitad del reparto: `movidos`, en el orden en que pasaron. */
const reparto = (movidos, mas = {}) => ({
  tablas: [
    { ...vieja, casillas: vieja.casillas.map((c) => c.map((x) => (movidos.includes(x.clave) ? null : x))) },
    encadenada('CASILLAS', 14, movidos, { alInicio: true, largo: 2 }),
  ],
  ...mas,
});
const una = (n, claves, mas = {}) => ({ tablas: [encadenada('TABLA CRECIENTE', n, claves, { alInicio: true, largo: n > 7 ? 2 : 3 })], ...mas });
const en = (texto, t, i) => ({ texto, en: [t, i] });
const ORDEN = [8, 36, 15, 24, 40]; // como los encuentra el recorrido de la tabla vieja

export const redimensionar = {
  id: 'redimensionar',
  titulo: 'Redimensionar y rehashear',
  corto: 'Redimensionar',
  escena: 'tabla',
  java: 'TablaCreciente',
  pseudocodigo: [
    'agregar(codigo):',
    '    si ya está: devolver falso',
    '    si con uno más la carga pasa de 0,75: redimensionar()',
    '    poner el nodo al inicio de la cadena de su casilla',
    '',
    'redimensionar():',
    '    viejas ← casillas',
    '    casillas ← tabla vacía del doble de tamaño',
    '    para cada cadena de viejas:',
    '        actual ← primer nodo de la cadena',
    '        mientras actual exista:',
    '            proximo ← actual.siguiente',
    '            j ← indice(actual.codigo), con la nueva capacidad',
    '            poner actual al inicio de la cadena j',
    '            actual ← proximo',
  ],
  pasos: [
    {
      titulo: 'Casi no quedan casilleros',
      texto: ['Hay 5 códigos en 7 casillas y ya se forman cadenas. Aquí cada nodo nuevo entra al inicio de su cadena, por eso el 8 va primero.'],
      estado: una(7, CINCO),
      codigo: ['private Nodo[] casillas;', 'private int tamano;'],
      pseudo: [],
    },
    {
      titulo: 'agregar: revisar la carga antes de entrar',
      texto: ['La carga es códigos entre casillas. Con el 53 serían 6 de 7, o 0,86. Pasa de 0,75, así que primero hay que crecer.'],
      estado: una(7, CINCO, { fuera: { clave: 53, en: [0, 4] }, activo: 53, vars: { codigo: 53, 'tamano + 1': 6, '0.75 * 7': '5.25' } }),
      codigo: ['agregar> if (tamano + 1 > 0.75 * casillas.length) {', 'agregar> redimensionar();'],
      pseudo: [3],
    },
    {
      titulo: 'redimensionar: una tabla del doble',
      texto: ['Llega un mueble de 14 casillas. No basta con copiar las cadenas en el mismo lugar: con 14 cambia el residuo, y más o menos la mitad de los códigos se muda.'],
      estado: reparto([]),
      codigo: ['redimensionar> Nodo[] viejas = casillas;', 'redimensionar> casillas = new Nodo[viejas.length * 2];'],
      pseudo: [7, 8],
    },
    {
      titulo: 'redimensionar: guardar el próximo',
      texto: ['Se empieza por la cadena de la casilla 1. <code>proximo</code> recuerda el 36, porque la flecha del 8 está a punto de cambiar.'],
      estado: reparto([], { activo: 8, punteros: { actual: 8, proximo: 36 }, cuenta: en('8 % 14 = 8', 1, 8), mira: [[0, 1], [1, 8]], vars: { i: 1, j: 8, actual: 8, proximo: 36 } }),
      codigo: ['redimensionar> Nodo proximo = actual.siguiente;', 'redimensionar> int j = indice(actual.codigo);'],
      pseudo: [12, 13],
    },
    {
      titulo: 'redimensionar: mover el nodo',
      texto: ['El 8 pasa a la casilla 8 de la tabla nueva. Es el mismo nodo: no se crea otro. Ahora <code>actual</code> es el 36.'],
      estado: reparto([8], { activo: 8, punteros: { actual: 36 }, mira: [[0, 1], [1, 8]], vars: { i: 1, actual: 36 } }),
      codigo: ['redimensionar> actual.siguiente = casillas[j];', 'redimensionar> casillas[j] = actual;', 'redimensionar> actual = proximo;'],
      pseudo: [14, 15],
    },
    {
      titulo: 'redimensionar: la cadena se reparte',
      texto: ['El 36 también va a la 8 y entra antes del 8. El 15 se queda en la 1. Una cadena de tres se convirtió en dos más cortas.'],
      estado: reparto([8, 36, 15], { activo: 15, cuenta: en('15 % 14 = 1', 1, 1), mira: [[0, 1], [1, 1], [1, 8]], vars: { i: 1, j: 1 } }),
      codigo: ['redimensionar> while (actual != null) {', 'redimensionar> actual.siguiente = casillas[j];', 'redimensionar> casillas[j] = actual;'],
      pseudo: [11, 14],
    },
    {
      titulo: 'redimensionar: cada código, en su nuevo lugar',
      texto: ['El 24 pasa de la 3 a la 10 y el 40, de la 5 a la 12. Al pasar de 7 a 14, un código solo puede quedarse igual o avanzar 7 casillas.'],
      estado: reparto(ORDEN, { mira: [[1, 10], [1, 12]] }),
      codigo: ['redimensionar> for (int i = 0; i < viejas.length; i++) {'],
      pseudo: [9],
    },
    {
      titulo: 'agregar: ahora sí entra',
      texto: ['El 53 calcula su casilla con la capacidad nueva: 11. La carga bajó a 6 de 14, o 0,43.'],
      estado: una(14, [...ORDEN, 53], { activo: 53, cuenta: en('53 % 14 = 11', 0, 11), mira: [[0, 11]], vars: { codigo: 53, i: 11 } }),
      codigo: ['agregar> int i = indice(codigo);', 'agregar> casillas[i] = nuevo;'],
      pseudo: [4],
    },
    {
      titulo: 'Un gasto grande, pocas veces',
      texto: ['Redimensionar mueve los n nodos: O(n). Como la tabla se duplica, la próxima vez tarda el doble en llegar. Repartido entre todos, agregar cuesta O(1) amortizado.'],
      estado: una(14, [...ORDEN, 53]),
      codigo: ['private void redimensionar() {', 'public boolean agregar(int codigo) {'],
      pseudo: [1, 6],
    },
  ],
  preguntas: [
    {
      texto: 'Al crecer de 7 a 14, alguien copia viejas[i] en casillas[i] sin recalcular. ¿Qué pasa al buscar el 24?',
      opciones: ['Se encuentra igual', 'Se busca en la casilla 10 y no aparece', 'Java lanza una excepción', 'Se encuentra, pero más lento'],
      correcta: 1,
      porque: 'El 24 quedó en la casilla 3, pero ahora 24 % 14 es 10. Sigue en la tabla y nadie lo encuentra.',
    },
    {
      texto: 'Una tabla de 8 casillas crece cuando la carga pasa de 0,75. ¿Al agregar qué código crece por primera vez?',
      opciones: ['El sexto', 'El séptimo', 'El octavo', 'El noveno'],
      correcta: 1,
      porque: '0,75 × 8 es 6. Con seis códigos la carga es justo 0,75 y no pasa; con el séptimo sí.',
    },
    {
      texto: '¿Por qué se duplica la capacidad en lugar de sumarle 10 casillas?',
      opciones: ['Porque el residuo solo funciona con números pares', 'Porque así los códigos quedan en orden', 'Porque con aumentos fijos se redimensiona demasiadas veces y agregar deja de ser O(1) amortizado', 'Porque gasta menos memoria'],
      correcta: 2,
      porque: 'Sumando 10, cada 10 códigos más o menos habría que mover todos los anteriores. Al duplicar, los movimientos se vuelven cada vez más escasos.',
    },
  ],
};
