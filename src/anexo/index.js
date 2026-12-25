import { logica } from './logica.js';
import { conjuntos } from './conjuntos.js';
import { funciones } from './funciones.js';
import { complejidad } from './complejidad.js';

/** Anexo A. Cada sección tiene teoría, dividida en temas, y ejercicios con solución. */
export const anexo = [logica, conjuntos, funciones, complejidad].map((s, i) => ({ corto: s.titulo, ...s, numero: `A.${i + 1}` }));
