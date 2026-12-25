import { ejercicios as listas } from './capitulo-1.js';
import { ejercicios as hashing } from './capitulo-2.js';
import { ejercicios as pilas } from './capitulo-3.js';
import { ejercicios as arboles } from './capitulo-4.js';
import { ejercicios as busqueda } from './capitulo-4-busqueda.js';
import { ejercicios as monticulos } from './capitulo-5.js';
import { ejercicios as grafos } from './capitulo-6.js';

export const ejercicios = { ...listas, ...hashing, ...pilas, ...arboles, ...busqueda, ...monticulos, ...grafos };
