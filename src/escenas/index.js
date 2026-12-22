import { crearEscenaPila } from './pila.js';
import { crearEscenaLista, describirLista } from './lista.js';
import { pintarDibujo, pintarFormula } from './dibujo.js';
import { COMPANIAS } from './mapa.js';
import { describirCola, pintarCafeteria } from './cola.js';
import { crearEscenaTabla, describirTabla, pintarCasilleros, pintarCuaderno } from './tabla.js';

const DIBUJO = { pie: 'El dibujo', pintar: (svg, e) => pintarDibujo(svg, e.elementos) };
const FORMULA = { pie: 'La fórmula', pintar: pintarFormula };
const CAFETERIA = { pie: 'La cafetería', pintar: pintarCafeteria };
const CASILLEROS = { pie: 'Los casilleros', pintar: pintarCasilleros };
const CUADERNO = { pie: 'El cuaderno', pintar: pintarCuaderno };

// Cada tipo de escena: el diagrama, el dibujo que lo acompaña, su descripción
// y las variables que se pueden leer en un estado.
export const ESCENAS = {
  pila: {
    crear: crearEscenaPila,
    compania: (cual) => (cual === 'formula' ? FORMULA : DIBUJO),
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
  cola: {
    crear: crearEscenaTabla,
    compania: () => CAFETERIA,
    describir: describirCola,
    variables: (e) => [...Object.entries(e.vars).map(([n, v]) => [n, String(v)]), ['elementos.length', String(e.tablas[0].casillas.length)]],
  },
  tabla: {
    crear: crearEscenaTabla,
    compania: (cual) => (cual === 'cuaderno' ? CUADERNO : CASILLEROS),
    describir: describirTabla,
    variables: (e) => [
      ...Object.entries(e.vars ?? {}).map(([n, v]) => [n, String(v)]),
      ...(e.tablas.length === 1 ? [['tamano', String(e.tablas[0].casillas.flat().filter(Boolean).length)], ['casillas.length', String(e.tablas[0].casillas.length)]] : []),
    ],
  },
};
