import { crearEscenaPila } from './pila.js';
import { crearEscenaLista, describirLista } from './lista.js';
import { pintarDibujo } from './dibujo.js';
import { COMPANIAS } from './mapa.js';

// Cada tipo de escena: el diagrama, el dibujo que lo acompaña, su descripción
// y las variables que se pueden leer en un estado.
export const ESCENAS = {
  pila: {
    crear: crearEscenaPila,
    compania: () => ({ pie: 'El dibujo', pintar: (svg, e) => pintarDibujo(svg, e.elementos) }),
    describir: (e) => [
      e.elementos.length ? `Pila, del fondo al tope: ${e.elementos.join(', ')}` : 'Pila vacía',
      e.fuera && `acaba de salir ${e.fuera}`,
      e.aviso,
    ].filter(Boolean).join('. '),
    variables: (e) => [['tamano', String(e.elementos.length)], ['tope', e.elementos.at(-1) ?? 'vacía'], ...(e.fuera ? [['salió', e.fuera]] : [])],
  },
  lista: {
    crear: crearEscenaLista,
    compania: (cual = 'mapa') => COMPANIAS[cual],
    describir: describirLista,
    variables: (e) => Object.entries(e.punteros ?? {}).filter(([, a]) => a).map(([nombre, a]) => (
      typeof a === 'string' ? [nombre, e.nodos[a].texto ?? a] : [nombre.replace(' = null', ''), 'null']
    )),
  },
};
