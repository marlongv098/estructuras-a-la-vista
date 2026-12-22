import { ejecutar } from '../motor/mini-java.js';
import { rangoMetodo } from '../codigo.js';
import { FICHAS } from '../escenas/mapa.js';
import { lugaresRonda } from '../escenas/lista.js';
import { aEstado, crearMemoria } from './memoria.js';

/** Ejecuta línea por línea el método elegido, tal como está escrito en Java. */
export function practicaTraza(java, { intro, casos }) {
  const nombres = Object.keys(casos);
  let elegido = nombres[0];
  let m;
  let pasos;
  let actual;
  let fin;
  function reiniciar() {
    const [a, b] = rangoMetodo(java, casos[elegido].metodo);
    m = crearMemoria(casos[elegido]);
    pasos = ejecutar(java.slice(a, b + 1), m);
    actual = aEstado(m);
    fin = false;
  }
  reiniciar();
  return {
    titulo: 'Ejecuta línea por línea',
    intro,
    registro: 'Líneas ejecutadas',
    opciones: nombres,
    operaciones: [{ id: 'linea', texto: 'Ejecutar la siguiente línea' }],
    contiene: () => false,
    get columnas() { return casos[elegido].columnas ?? 5; },
    get filas() { return casos[elegido].filas ?? 1; },
    get compania() { return casos[elegido].compania; },
    terminada: () => fin,
    estado: () => actual,
    elegir(nombre) { elegido = nombre; reiniciar(); },
    reiniciar,
    ejecutar() {
      const p = pasos.next().value;
      fin = 'devuelve' in p;
      actual = aEstado(m, { previo: actual, mas: p.devuelve?.nombre ? { devuelve: p.devuelve } : {} });
      return { texto: p.texto, estado: actual, codigo: [[rangoMetodo(java, casos[elegido].metodo)[0] + p.linea], []] };
    },
  };
}

/** Mesa de juego: cada operación ejecuta el método de ListaCircular. */
export function practicaCircular(java) {
  const INICIAL = ['Rojo', 'Azul', 'Verde', 'Ámbar'];
  let asientos; // orden de los nodos en el dibujo; no cambia al pasar el turno
  let ultimo;
  const reiniciar = () => { asientos = [...INICIAL]; ultimo = 'Ámbar'; };
  reiniciar();
  const turnos = () => { const i = asientos.indexOf(ultimo) + 1; return [...asientos.slice(i), ...asientos.slice(0, i)]; };

  function correr(metodo, args) {
    const m = crearMemoria({ forma: 'circular', lista: turnos(), args });
    const [a, b] = rangoMetodo(java, metodo);
    const lineas = new Set();
    let devuelve;
    for (const p of ejecutar(java.slice(a, b + 1), m)) { lineas.add(a + p.linea); devuelve = p.devuelve; }
    return { m, devuelve, codigo: [[...lineas], []] };
  }
  function dibujar(m, activo) {
    const quedan = new Set();
    for (let n = m.campos.ultimo; n && !quedan.has(n); n = n.siguiente) quedan.add(n);
    m.nodos = m.nodos.filter((n) => quedan.has(n));
    const lugares = lugaresRonda(asientos.length);
    for (const n of m.nodos) n.sitio = lugares[asientos.indexOf(n.dato)];
    m.locales = {};
    return aEstado(m, { activo });
  }

  return {
    titulo: 'Organiza la mesa',
    intro: 'Sienta jugadores, pasa el turno o retira a alguien. Juega siempre el que sigue después de «ultimo».',
    opciones: Object.keys(FICHAS),
    operaciones: [
      { id: 'pasarTurno', texto: 'pasarTurno()' },
      { id: 'addLast', conDato: true, nuevo: true },
      { id: 'remove', conDato: true },
    ],
    contiene: (d) => asientos.includes(d),
    columnas: 3,
    filas: 2,
    estado: () => dibujar(crearMemoria({ forma: 'circular', lista: turnos() })),
    datos: turnos,
    reiniciar,
    ejecutar(op, dato) {
      const llamada = op === 'pasarTurno' ? 'pasarTurno()' : `${op}("${dato}")`;
      const { m, devuelve, codigo } = correr(op, op === 'pasarTurno' ? {} : { dato });
      if (op === 'addLast') asientos.splice(asientos.indexOf(ultimo) + 1, 0, dato);
      if (op === 'remove') asientos = asientos.filter((d) => d !== dato);
      ultimo = m.campos.ultimo?.dato ?? null;
      const activo = op === 'pasarTurno' ? m.campos.ultimo?.nombre : op === 'addLast' ? dato : undefined;
      return { texto: devuelve === undefined ? llamada : `${llamada} devuelve ${typeof devuelve === 'string' ? `"${devuelve}"` : devuelve}`, estado: dibujar(m, activo), codigo };
    },
  };
}
