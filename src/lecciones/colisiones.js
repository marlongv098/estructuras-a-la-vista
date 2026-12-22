import { borrar, directa, encadenada } from '../escenas/tabla.js';

const cadena = (claves, mas = {}) => ({ tablas: [encadenada('ENCADENAMIENTO', 7, claves)], ...mas });
const sondeo = (claves, mas = {}) => ({ tablas: [directa('SONDEO LINEAL', 7, claves)], ...mas });
const en = (texto, i) => ({ texto, en: [0, i] });
const miradas = (...is) => ({ mira: is.map((i) => [0, i]), saltos: is });
const LLENA = [15, 24, 36, 8];
const sinEl36 = { tablas: [borrar(directa('SONDEO LINEAL', 7, LLENA), 36)] };

export const colisiones = {
  id: 'colisiones',
  titulo: 'Manejo de colisiones',
  corto: 'Colisiones',
  escena: 'tabla',
  java: ['TablaEncadenada', 'TablaSondeo'],
  pseudocodigo: [
    'Encadenamiento',
    'agregar(codigo):',
    '    recorrer la cadena de su casilla',
    '    si el codigo ya está: devolver falso',
    '    enganchar un nodo al final de la cadena',
    'contiene(codigo):',
    '    recorrer la cadena de su casilla hasta hallarlo',
    'quitar(codigo):',
    '    buscar el nodo y el anterior en la cadena',
    '    saltarse el nodo, como en una lista simple',
    '',
    'Sondeo lineal',
    'agregar(codigo):',
    '    i ← indice(codigo)',
    '    mientras la casilla i esté ocupada: i ← la que sigue',
    '    guardar el codigo en la casilla i',
    'buscar(codigo):',
    '    i ← indice(codigo)',
    '    mientras la casilla i se haya usado alguna vez:',
    '        si tiene el codigo: devolver i',
    '        i ← la que sigue',
    '    devolver -1',
    'quitar(codigo):',
    '    marcar su casilla como borrada',
  ],
  pasos: [
    {
      titulo: 'Tres usuarios, un casillero',
      texto: ['A los códigos 15, 36 y 8 les toca la casilla 1. El 15 llegó primero. Hay dos salidas: compartir la casilla o buscar otra.'],
      estado: sondeo([15, 24], { fuera: { clave: 36, en: [0, 1] }, activo: 36, cuenta: en('36 % 7 = 1', 1), mira: [[0, 1]] }),
      codigo: ['TablaEncadenada.indice> return Math.floorMod(codigo, casillas.length);'],
      pseudo: [],
    },
    {
      titulo: 'agregar: encadenar en la misma casilla',
      texto: ['La primera salida es una lista enlazada por casilla. El 36 se engancha después del 15.'],
      estado: cadena([15, 24, 36], { activo: 36, cuenta: en('36 % 7 = 1', 1), mira: [[0, 1]], vars: { codigo: 36, i: 1 } }),
      codigo: ['TablaEncadenada.agregar> while (actual.codigo != codigo && actual.siguiente != null) {', 'TablaEncadenada.agregar> actual.siguiente = new Nodo(codigo);'],
      pseudo: [3, 5],
    },
    {
      titulo: 'contiene: recorrer una sola cadena',
      texto: ['Ya entró el 8. Para encontrarlo se comparan 15, 36 y 8: tres nodos. El 24 está en otra cadena y no cuesta nada.'],
      estado: cadena(LLENA, { activo: 8, punteros: { actual: 8 }, mira: [[0, 1]], vars: { codigo: 8 } }),
      codigo: ['TablaEncadenada.contiene> while (actual != null && actual.codigo != codigo) {', 'TablaEncadenada.contiene> actual = actual.siguiente;'],
      pseudo: [7],
    },
    {
      titulo: 'quitar: igual que en una lista simple',
      texto: ['Para retirar el 36, el 15 pasa a señalar al 8. Es el mismo salto con <code>anterior</code> y <code>actual</code> del capítulo 1.'],
      estado: cadena([15, 24, 8], { punteros: { anterior: 15 }, mira: [[0, 1]], vars: { codigo: 36, i: 1 } }),
      codigo: ['TablaEncadenada.quitar> anterior.siguiente = actual.siguiente;'],
      pseudo: [9, 10],
    },
    {
      titulo: 'agregar: sondear la casilla siguiente',
      texto: ['La segunda salida no usa nodos. El 36 encuentra ocupada la casilla 1 y se queda en la 2, la siguiente libre.'],
      estado: sondeo([15, 24, 36], { activo: 36, cuenta: en('36 % 7 = 1', 1), ...miradas(1, 2), vars: { codigo: 36, i: 2 } }),
      codigo: ['TablaSondeo.agregar> while (casillas[i] != null && casillas[i] != BORRADA) {', 'TablaSondeo.agregar> i = (i + 1) % casillas.length;', 'TablaSondeo.agregar> casillas[i] = codigo;'],
      pseudo: [15, 16],
    },
    {
      titulo: 'agregar: los grupos crecen',
      texto: ['El 8 pasa por la 1, la 2 y la 3 hasta quedar en la 4. Ahora también a los códigos de las casillas 2, 3 y 4 les toca caminar.'],
      estado: sondeo(LLENA, { activo: 8, cuenta: en('8 % 7 = 1', 1), ...miradas(1, 2, 3, 4), vars: { codigo: 8, i: 4 } }),
      codigo: ['TablaSondeo.agregar> while (casillas[i] != null && casillas[i] != BORRADA) {', 'TablaSondeo.agregar> i = (i + 1) % casillas.length;'],
      pseudo: [15],
    },
    {
      titulo: 'buscar: parar en la primera sin usar',
      texto: ['Se busca el 22, que empieza en la casilla 1. Camina hasta la 5, que nunca se usó: si estuviera en la tabla, se habría guardado antes.'],
      estado: sondeo(LLENA, { cuenta: en('22 % 7 = 1', 1), ...miradas(1, 2, 3, 4, 5), vars: { codigo: 22, i: 5 } }),
      codigo: ['TablaSondeo.buscar> while (casillas[i] != null && vistas < casillas.length) {', 'TablaSondeo.buscar> return -1;'],
      pseudo: [19, 22],
    },
    {
      titulo: 'quitar: dejar una marca',
      texto: ['Al retirar el 36, su casilla queda marcada. Con <code>null</code>, la búsqueda del 8 pararía ahí y diría que no está.'],
      estado: { ...sinEl36, activo: 8, cuenta: en('8 % 7 = 1', 1), ...miradas(1, 2, 3, 4), vars: { codigo: 8, i: 4 } },
      codigo: ['TablaSondeo.quitar> casillas[i] = BORRADA;'],
      pseudo: [24],
    },
    {
      titulo: 'Cuál conviene',
      texto: ['Encadenar soporta más códigos que casillas, pero gasta un nodo por código. Sondear ahorra nodos y necesita casillas libres. Si todos chocan, las dos cuestan O(n).'],
      estado: cadena([15, 24, 36, 8, 40, 53]),
      codigo: ['private final Nodo[] casillas;', 'private final Integer[] casillas;'],
      pseudo: [1, 12],
    },
  ],
  preguntas: [
    {
      texto: 'Tabla de 5 casillas con sondeo lineal, vacía. Agregas 12, 7 y 3, en ese orden. ¿Dónde queda el 3?',
      opciones: ['En la casilla 2', 'En la casilla 3', 'En la casilla 4', 'En la casilla 0'],
      correcta: 2,
      porque: 'El 12 va a la 2. El 7 también quería la 2 y pasa a la 3. El 3 encuentra ocupada la 3 y queda en la 4.',
    },
    {
      texto: 'Con encadenamiento, guardas 100 códigos en 10 casillas y todos quedan en la misma. ¿Cuánto cuesta buscar uno que no está?',
      opciones: ['Una comparación', '10 comparaciones', '100 comparaciones', 'No se puede: solo caben 10'],
      correcta: 2,
      porque: 'La tabla se comporta como una sola lista de 100 nodos y hay que llegar al final.',
    },
    {
      texto: 'Con sondeo, ¿por qué agregar puede ocupar una casilla borrada, pero buscar no se detiene en ella?',
      opciones: ['Porque buscar es más lento', 'Porque lo que se busca pudo quedar más adelante cuando esa casilla estaba ocupada', 'Porque la casilla borrada conserva el código', 'Porque así tamano no cambia'],
      correcta: 1,
      porque: 'La marca dice «aquí hubo alguien»: otros códigos pudieron saltar esa casilla. Para guardar uno nuevo, en cambio, está disponible.',
    },
  ],
};
