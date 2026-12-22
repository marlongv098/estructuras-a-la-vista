import { practicaPila } from './pila.js';
import { practicaCola } from './cola.js';
import { practicaInvertir, practicaLista } from './listas.js';
import { practicaColisiones, practicaCreciente, practicaMapas, practicaSimple } from './tablas.js';
import { practicaCircular, practicaTraza } from './traza.js';

// Cada práctica recibe las líneas del código Java que muestra su lección.
export const practicas = {
  pilas: practicaPila,
  colas: practicaCola,
  simples: () => practicaLista(),
  dobles: () => practicaLista({ doble: true }),
  circular: practicaCircular,
  invertir: practicaInvertir,
  tabla: practicaSimple,
  colisiones: practicaColisiones,
  redimensionar: practicaCreciente,
  mapas: practicaMapas,
  propiedades: (java) => practicaTraza(java, {
    intro: 'Elige un problema y ejecútalo. Antes de cada clic, predice qué referencia va a cambiar.',
    casos: {
      medio: { metodo: 'medio', forma: 'suelta', lista: ['Portal', 'Terminal', 'Parque', 'Museo', 'Estadio'] },
      tieneCiclo: { metodo: 'tieneCiclo', forma: 'suelta', lista: ['Portal', 'Terminal', 'Parque', 'Museo', 'Estadio'], vuelveA: 'Parque' },
      unir: { metodo: 'unir', forma: 'suelta', lista: [5, 20, 35], otra: [10, 25, 40], columnas: 4, filas: 2, compania: 'horario' },
    },
  }),
};
