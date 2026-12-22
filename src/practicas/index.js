import { practicaPila } from './pila.js';
import { practicaInvertir, practicaLista } from './listas.js';

export const practicas = {
  pilas: practicaPila,
  simples: () => practicaLista(),
  dobles: () => practicaLista({ doble: true }),
  invertir: practicaInvertir,
};
