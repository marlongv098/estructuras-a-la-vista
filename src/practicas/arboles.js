import { crearLista } from '../motor/mini-java.js';
import { camino, LLAVE, medir, numerar, rama } from '../escenas/arbol.js';
import { crearNodoArbol, hallar, leerArbol, plantar } from './memoria-arbol.js';
import { crearObjeto } from './memoria-tabla.js';

const PADRES = Object.fromEntries(Object.entries(medir(LLAVE)).filter(([, n]) => n.padre).map(([d, n]) => [d, n.padre]));

/** Armar la llave: cada operación ejecuta el método de ArbolBinario. */
export function practicaArbol(java) {
  let a;
  const reiniciar = () => { a = crearObjeto(java, 'ArbolBinario', { raiz: plantar(rama('Final', rama('Semi 1'), rama('Semi 2'))) }, { crear: crearNodoArbol }); };
  reiniciar();
  const estado = (mas) => ({ arbol: leerArbol(a.campos.raiz), punteros: { raiz: 'Final' }, ...mas });
  return {
    titulo: 'Arma la llave',
    intro: 'Agrega los partidos y equipos que faltan. Cada uno cuelga de su partido, así que prueba qué pasa si agregas a los Pumas antes que los Cuartos.',
    opciones: ['Lobos', 'Cuartos', 'Pumas', 'Zorros', 'Osos', 'Linces', 'Final'],
    operaciones: [{ id: 'agregar', conDato: true, nuevo: true }, { id: 'contiene', conDato: true }, { id: 'size', texto: 'size()' }],
    contiene: (d) => hallar(a.campos.raiz, d) !== null,
    estado,
    reiniciar,
    ejecutar(op, dato) {
      a.lineas.clear();
      a.visitas.length = 0;
      const args = { agregar: [PADRES[dato], dato], contiene: [dato], size: [] }[op];
      const r = a.llamar(op, args);
      const vistos = a.visitas.map((n) => n.dato);
      const llamada = `${op}(${args.map((x) => `"${x}"`).join(', ')})`;
      const codigo = [[...a.lineas], []];
      if (op === 'agregar') {
        return r
          ? { texto: `${llamada} devuelve true`, codigo, estado: estado({ activo: dato, via: [dato] }) }
          : { texto: `${llamada} devuelve false · ${args[0]} no está`, fallo: true, codigo, estado: estado({ aviso: `${args[0]} no está en el árbol` }) };
      }
      return {
        texto: `${llamada} devuelve ${r} · mira ${vistos.length} ${vistos.length === 1 ? 'nodo' : 'nodos'}`,
        codigo,
        estado: estado({ fichas: numerar(vistos), ...(op === 'contiene' && r ? { activo: dato } : {}) }),
      };
    },
  };
}

/**
 * Ejecuta paso a paso un método que se llama a sí mismo.
 *
 * Caso: { metodo, args?, arbol?, activos?, punteros?, fichas?: 'orden' | 'devuelve' }
 */
export function practicaRecursion(java, clase, { titulo, intro, casos }) {
  let elegido = Object.keys(casos)[0];
  let o;
  let pasos;
  let actual;
  let fin;
  let salida;
  let resultados;
  let raiz;

  function dibujar() {
    const { args = [], punteros = {}, fichas } = casos[elegido];
    const marcos = o.llamadas;
    const locales = marcos.at(-1) ?? {};
    const cola = Object.values(locales).find((v) => v?.nombre === 'cola vacía');
    const nodo = locales.nodo?.dato ?? null;
    const arbol = leerArbol(raiz);
    const vars = Object.fromEntries(Object.entries(locales)
      .filter(([k, v]) => !['nodo', 'raiz', 'salida', 'cola'].includes(k) && !args.includes(v))
      .map(([k, v]) => [k, v?.dato ?? v]));
    return {
      arbol,
      punteros,
      ...(nodo ? { activo: nodo, via: camino(medir(arbol), nodo).slice(0, -1) } : {}),
      fichas: fichas === 'devuelve' ? { ...resultados } : numerar(salida.datos),
      vars: { ...('nodo' in locales ? { nodo } : {}), ...vars },
      ...(fichas === 'devuelve' ? {} : { salida: [...salida.datos] }),
      ...(cola
        ? { compania: 'espera', cola: cola.datos.map((n) => n.dato) }
        : { compania: 'llamadas', pila: marcos.map((l) => l.nodo?.dato ?? 'null') }),
    };
  }
  function reiniciar() {
    const { metodo, args = [], arbol = LLAVE, fichas } = casos[elegido];
    o = crearObjeto(java, clase, {}, { crear: crearNodoArbol, profundo: true });
    raiz = plantar(arbol);
    salida = crearLista('salida');
    resultados = {};
    pasos = o.entrar(metodo, [raiz, ...args, ...(fichas === 'devuelve' ? [] : [salida])]);
    fin = false;
    actual = { arbol: leerArbol(raiz), punteros: casos[elegido].punteros ?? {}, compania: 'llamadas', pila: [] };
  }
  /** Ejecuta una línea más y dibuja. Termina cuando ya no queda ninguna. */
  function avanzar() {
    const { value: p, done } = pasos.next();
    if (done) { fin = true; return null; }
    if (p.devuelve !== undefined && p.locales.nodo) resultados[p.locales.nodo.dato] = p.devuelve?.dato ?? p.devuelve ?? 'null';
    actual = dibujar();
    return p;
  }
  reiniciar();
  return {
    titulo,
    intro,
    registro: 'Líneas ejecutadas',
    opciones: Object.keys(casos),
    operaciones: [{ id: 'linea', texto: 'Ejecutar la siguiente línea' }, { id: 'nodo', texto: 'Ir al próximo nodo' }],
    contiene: () => false,
    terminada: () => fin,
    estado: () => actual,
    elegir(nombre) { elegido = nombre; reiniciar(); },
    reiniciar,
    ejecutar(op) {
      const antes = Object.keys(actual.fichas ?? {}).length;
      let p;
      do {
        p = avanzar();
      } while (op === 'nodo' && p && Object.keys(actual.fichas).length === antes);
      if (fin) actual = { ...actual, activo: undefined, via: [], vars: {}, pila: [] };
      return { texto: fin ? 'Terminó' : p.texto, estado: actual, codigo: [fin ? [] : [p.linea], []] };
    },
  };
}
