import { lecciones } from './lecciones/index.js';
import { libro } from './libro.js';
import { practicas } from './practicas/index.js';
import { ejercicios } from './ejercicios/capitulo-1.js';
import { extraerMetodo, limpiarJava } from './codigo.js';

const fuentes = import.meta.glob('../java/src/main/java/estructuras/*.java', { query: '?raw', import: 'default', eager: true });

/** Secciones en el orden del libro, con su número. Las pendientes no traen lección. */
export const secciones = libro.flatMap((c, i) => c.secciones.map((s, k) => {
  const l = lecciones.find((x) => x.id === s.leccion);
  if (!l) return { ...s, numero: `${i + 1}.${k + 1}`, capitulo: i };
  const lineas = limpiarJava(fuentes[`../java/src/main/java/estructuras/${l.java}.java`]).split('\n');
  return {
    ...s,
    numero: `${i + 1}.${k + 1}`,
    capitulo: i,
    leccion: l,
    java: l.metodo ? extraerMetodo(lineas, l.metodo) : lineas,
    problemas: ejercicios[l.id] ?? [],
  };
}));
export const escritas = secciones.filter((s) => s.leccion);

// Lo que hace el estudiante en cada sección dura mientras la página esté abierta.
const sesiones = new Map();
export function sesionDe(seccion) {
  const { id } = seccion.leccion;
  if (!sesiones.has(id)) {
    sesiones.set(id, {
      practica: { motor: practicas[id](seccion.java), llamadas: [], dato: null, ultima: null },
      ejercicios: { cual: 0, respuestas: null, preguntas: seccion.leccion.preguntas.map(() => []) },
    });
  }
  return sesiones.get(id);
}

/** Preferencias y avance. Si el navegador no deja guardar, solo duran la visita. */
export const guardado = {
  leer(clave, siNo) {
    try { return JSON.parse(localStorage.getItem(`eav.${clave}`)) ?? siNo; } catch { return siNo; }
  },
  poner(clave, valor) {
    try { localStorage.setItem(`eav.${clave}`, JSON.stringify(valor)); } catch { /* sin almacenamiento */ }
  },
};
