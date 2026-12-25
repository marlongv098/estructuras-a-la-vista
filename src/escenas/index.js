import { crearEscenaArbol, describirArbol, pintarEspera, pintarLlamadas, pintarLlave, pintarOrden } from './arbol.js';
import { crearEscenaMonticulo, describirMonticulo, pintarBarras, pintarEntrada, pintarUrgencias, variablesMonticulo } from './monticulo.js';
import { crearEscenaGrafo, describirGrafo, pintarCandidatos, pintarColaGrafo, pintarPilaGrafo, pintarPlano, pintarPorRevisar } from './grafo.js';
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

const ARBOL = {
  llave: { pie: 'La llave', pintar: pintarLlave },
  llamadas: { pie: 'Llamadas abiertas', pintar: pintarLlamadas },
  espera: { pie: 'La cola', pintar: pintarEspera },
  orden: { pie: 'En inorden', pintar: pintarOrden },
};

const MONTICULO = {
  urgencias: { pie: 'Urgencias', pintar: pintarUrgencias },
  barras: { pie: 'El arreglo', pintar: pintarBarras },
  entrada: { pie: 'La entrada', pintar: pintarEntrada },
};

const GRAFO = {
  plano: { pie: 'El plano', pintar: pintarPlano },
  cola: { pie: 'La cola', pintar: pintarColaGrafo },
  prioridad: { pie: 'Cola de prioridad', pintar: pintarCandidatos },
  aristas: { pie: 'Por revisar', pintar: pintarPorRevisar },
  llamadas: { pie: 'Llamadas abiertas', pintar: pintarPilaGrafo },
  pila: { pie: 'La pila', pintar: pintarColaGrafo },
};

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
  arbol: {
    crear: crearEscenaArbol,
    compania: (cual = 'llave') => ARBOL[cual],
    describir: describirArbol,
    variables: (e) => [
      ...Object.entries(e.punteros ?? {}).map(([n, d]) => [n, String(d)]),
      ...Object.entries(e.vars ?? {}).map(([n, v]) => [n, String(v)]),
      ...(e.salida ? [['salida', e.salida.join(', ') || 'vacía']] : []),
    ],
  },
  monticulo: {
    crear: crearEscenaMonticulo,
    compania: (cual = 'urgencias') => MONTICULO[cual],
    describir: describirMonticulo,
    variables: variablesMonticulo,
  },
  grafo: {
    crear: crearEscenaGrafo,
    compania: (cual = 'plano') => GRAFO[cual],
    describir: describirGrafo,
    variables: (e) => [
      ...Object.entries({ ...e.punteros, ...e.vars }).map(([n, v]) => [n, String(v)]),
      ...(e.salida ? [['salida', e.salida.join(', ') || 'vacía']] : []),
    ],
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
