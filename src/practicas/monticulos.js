import { crearMonticulo, FalloJava } from '../motor/mini-java.js';
import { mitades, monton, padre } from '../escenas/monticulo.js';
import { crearObjeto } from './memoria-tabla.js';

/** Un objeto Frente de ProblemasMonticulo. */
const crearFrente = (dato, lista, posicion) => ({ nombre: String(dato), dato, lista, posicion });
const dato = (x) => x?.dato ?? x;
const datosDe = (m) => m.datos.map(dato);
const decir = (args) => args.filter((a) => a !== null && typeof a !== 'object').join(', ');

/** Cada operación ejecuta el método de ColaPrioridad. */
export function practicaPrioridad(java) {
  let c;
  const reiniciar = () => { c = crearObjeto(java, 'ColaPrioridad', { datos: [80, 50, 70, 20, 40, 30, 60, ...Array(8).fill(null)], tamano: 7 }); };
  reiniciar();
  const datos = () => c.campos.datos.slice(0, c.campos.tamano);
  const estado = (mas) => monton(datos(), { vars: { tamano: c.campos.tamano }, ...mas });
  return {
    titulo: 'Atiende urgencias',
    intro: 'Antes de cada <code>sacar()</code>, predice quién pasa a la casilla 0. Después agrega el 90 y cuenta cuántas veces sube.',
    opciones: [10, 20, 30, 40, 50, 60, 70, 80, 90],
    operaciones: [{ id: 'agregar', conDato: true, nuevo: true }, { id: 'sacar' }, { id: 'verPrimero' }],
    contiene: (d) => datos().includes(d),
    estado,
    reiniciar,
    ejecutar(op, d) {
      const llamada = `${op}(${op === 'agregar' ? d : ''})`;
      c.lineas.clear();
      let r;
      let cambios = 0;
      try {
        const pasos = c.entrar(op, op === 'agregar' ? [d] : []);
        for (;;) {
          const { done, value } = pasos.next();
          if (done) { r = value; break; }
          if (value.llama?.nombre === 'cambiar') cambios += 1;
        }
      } catch (e) {
        if (!(e instanceof FalloJava)) throw e;
        return { texto: `${llamada} lanza NoSuchElementException`, fallo: true, codigo: [[...c.lineas], []], estado: estado({ aviso: 'La cola está vacía' }) };
      }
      const codigo = [[...c.lineas], []];
      const cuenta = `${cambios} ${cambios === 1 ? 'cambio' : 'cambios'}`;
      if (op === 'agregar') {
        const camino = [];
        for (let i = c.campos.tamano - 1, k = 0; k < cambios; i = padre(i), k += 1) camino.push(datos()[i]);
        return { texto: `${llamada} · ${cuenta}`, codigo, estado: estado({ activo: d, via: camino }) };
      }
      if (op === 'verPrimero') return { texto: `${llamada} devuelve ${r}`, codigo, estado: estado({ activo: r }) };
      return { texto: `${llamada} devuelve ${r} · ${cuenta}`, codigo, estado: estado({ activo: c.campos.tamano ? datos()[0] : [] }) };
    },
  };
}

/**
 * Ejecuta un método línea por línea o hasta que cambien los datos del montículo.
 * `casos` trae, para cada opción, preparar() → { pasos, dibujar(ultima) }.
 */
function practicaPorLineas({ titulo, intro, salto, casos }) {
  let elegido = Object.keys(casos)[0];
  let caso;
  let actual;
  let fin;
  const reiniciar = () => { caso = casos[elegido](); fin = false; actual = caso.dibujar(null); };
  reiniciar();
  /** Avanza una línea. Lo que ocurre dentro de cambiar() se ve como un solo paso. */
  function avanzar() {
    let r;
    do { r = caso.pasos.next(); } while (!r.done && r.value.metodo === 'cambiar');
    if (r.done) { fin = true; return null; }
    caso.anotar?.(r.value);
    return r.value;
  }
  const huella = (e) => JSON.stringify(e.monticulos);
  return {
    titulo,
    intro,
    registro: 'Líneas ejecutadas',
    opciones: Object.keys(casos),
    operaciones: [{ id: 'linea', texto: 'Ejecutar la siguiente línea' }, { id: 'cambio', texto: salto }],
    contiene: () => false,
    terminada: () => fin,
    estado: () => actual,
    elegir(nombre) { elegido = nombre; reiniciar(); },
    reiniciar,
    ejecutar(op) {
      const antes = huella(actual);
      let p;
      do {
        p = avanzar();
        actual = caso.dibujar(p);
      } while (op === 'cambio' && p && huella(actual) === antes);
      const texto = p?.llama ? `Llama a ${p.llama.nombre}(${decir(p.llama.args)})` : p?.texto;
      return { texto: fin ? 'Terminó' : texto, estado: actual, codigo: [fin ? [] : [p.linea], []] };
    },
  };
}

/** Un método que ordena o arma un arreglo: construir u ordenar. */
const sobreArreglo = (java, clase, metodo, inicial) => () => {
  const datos = [...inicial];
  const o = crearObjeto(java, clase, {}, { profundo: true });
  let n = datos.length;
  let sigue = n;
  return {
    pasos: o.entrar(metodo, [datos]),
    anotar(p) {
      n = sigue;
      // Cuando termine de llevar la raíz al final, el montículo pierde esa casilla.
      if (p.llama?.nombre === 'cambiar' && p.metodo === 'ordenar') [, , sigue] = p.llama.args;
    },
    dibujar(p) {
      const compania = metodo === 'ordenar' ? 'barras' : 'urgencias';
      // Sin línea es el comienzo o el final; al terminar de ordenar, todas las casillas están fijas.
      if (!p) return monton([...datos], { n: n < datos.length ? 0 : n, compania });
      const { i, hijo, fin } = p.locales;
      const punteros = Object.fromEntries(Object.entries({ i, hijo, fin }).filter(([, k]) => k >= 0 && k < n).map(([k, v]) => [k, datos[v]]));
      return monton([...datos], {
        n,
        punteros,
        activo: Object.values(punteros),
        vars: { n },
        compania,
      });
    },
  };
};

const ARREGLOS = { 'Como llegan': [20, 50, 30, 80, 40, 70, 60], 'De menor a mayor': [20, 30, 40, 50, 60, 70, 80], 'De mayor a menor': [80, 70, 60, 50, 40, 30, 20] };
const porArreglo = (java, clase, metodo) => Object.fromEntries(Object.entries(ARREGLOS).map(([n, d]) => [n, sobreArreglo(java, clase, metodo, d)]));

export const practicaConstruir = (java) => practicaPorLineas({
  titulo: 'Construye el montículo',
  intro: 'Elige cómo llegan los pacientes y ejecuta <code>construir</code>. Antes de cada cambio, predice qué hijo va a subir. ¿Con cuál arreglo no hay ninguno?',
  salto: 'Ir al próximo cambio',
  casos: porArreglo(java, 'MonticuloBinario', 'construir'),
});
export const practicaHeapsort = (java) => practicaPorLineas({
  titulo: 'Ordena el arreglo',
  intro: 'Elige un arreglo y ordénalo. ¿Se ahorra trabajo si ya venía de menor a mayor?',
  salto: 'Ir al próximo cambio',
  casos: porArreglo(java, 'Heapsort', 'ordenar'),
});

export const LLEGAN = [42, 75, 60, 88, 51, 93];
export const LISTAS = [[12, 40, 71], [18, 25, 90], [33, 52, 64]];
export const FLUJO = [50, 20, 70, 40, 60, 80];
const cuantos = (datos, x) => datos.indexOf(x) + 1;

export const practicaProblemas = (java) => practicaPorLineas({
  titulo: 'Tres problemas, una idea',
  intro: 'Elige un problema y ejecútalo. Antes de cada clic, predice qué dato queda en la casilla 0.',
  salto: 'Ir al próximo cambio',
  casos: {
    'Los 3 mayores': () => {
      const o = crearObjeto(java, 'ProblemasMonticulo', {}, { profundo: true });
      let guardado = crearMonticulo();
      let llego;
      return {
        pasos: o.entrar('mayores', [LLEGAN, 3]),
        dibujar(p) {
          guardado = p?.locales.mejores ?? guardado;
          llego = p?.locales.dato ?? llego;
          return monton(datosDe(guardado), {
            menor: true, compania: 'entrada', entrada: [{ datos: LLEGAN, usados: cuantos(LLEGAN, llego), ultimo: p ? llego : undefined }],
            activo: datosDe(guardado).filter((x) => p && x === llego), vars: { k: 3, ...(p && llego ? { dato: llego } : {}) },
          });
        },
      };
    },
    'Unir listas': () => {
      const o = crearObjeto(java, 'ProblemasMonticulo', {}, { crear: crearFrente, profundo: true });
      let guardado = crearMonticulo();
      let salida = [];
      return {
        pasos: o.entrar('unir', [LISTAS]),
        dibujar(p) {
          guardado = p?.locales.frentes ?? guardado;
          salida = p?.locales.salida ? [...p.locales.salida.datos] : salida;
          const dentro = datosDe(guardado);
          const menor = p?.locales.menor?.dato;
          const fuera = new Set([...salida, ...dentro, menor]);
          return monton(dentro, {
            menor: true, compania: 'entrada', salida: [...salida], vars: menor ? { menor } : {},
            entrada: LISTAS.map((datos) => ({ datos, usados: datos.filter((x) => fuera.has(x)).length, ultimo: datos.find((x) => x === menor) })),
          });
        },
      };
    },
    Mediana: () => {
      const o = crearObjeto(java, 'Mediana', { menores: crearMonticulo(true), mayores: crearMonticulo() }, { profundo: true });
      let llego;
      return {
        pasos: (function* llegar() { for (const x of FLUJO) yield* o.entrar('agregar', [x]); }()),
        dibujar(p) {
          llego = p?.locales.dato ?? llego;
          const [bajos, altos] = [datosDe(o.campos.menores), datosDe(o.campos.mayores)];
          return mitades(bajos, altos, {
            compania: 'entrada', entrada: [{ datos: FLUJO, usados: cuantos(FLUJO, llego), ultimo: p ? llego : undefined }],
            activo: [...bajos, ...altos].filter((x) => p && x === llego),
            // La mediana solo se puede leer cuando agregar() ya terminó.
            vars: !p && bajos.length ? { 'mediana()': o.llamar('mediana', []) } : {},
          });
        },
      };
    },
  },
});
