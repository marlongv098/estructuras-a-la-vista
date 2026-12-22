import { camposTabla, crearObjeto, leerCasillas } from './memoria-tabla.js';

const SIETE = 7;
const SIN_INDICE = { sinResaltar: ['indice'] }; // para que el código se abra en el método que se llamó
const casillaDe = (dato, n) => dato % n;
const operacion = (dato, n) => ({ texto: `${dato} % ${n} = ${casillaDe(dato, n)}`, en: [0, casillaDe(dato, n)] });
const borradasDe = (casillas) => casillas.flatMap((c, i) => (c === -1 ? [i] : []));
const distintos = (xs) => xs.filter((x, i) => x !== xs[i - 1]);
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

/** Ejecuta un método de Java y reúne las líneas por las que pasó. */
function correr(objeto, metodo, args) {
  objeto.lineas.clear();
  objeto.rastro.length = 0;
  const devuelve = objeto.llamar(metodo, args);
  return { devuelve, codigo: [[...objeto.lineas], []] };
}

const OPERACIONES = [{ id: 'agregar', conDato: true }, { id: 'contiene', conDato: true }, { id: 'quitar', conDato: true }];

export function practicaSimple(java) {
  let t;
  const reiniciar = () => { t = crearObjeto(java, 'TablaSimple', camposTabla(SIETE)); for (const c of [15, 24]) t.llamar('agregar', [c]); };
  const estado = (mas) => ({ tablas: [{ nombre: 'TABLA HASH', largo: 0, casillas: leerCasillas(t.campos.casillas) }], ...mas });
  reiniciar();
  return {
    titulo: 'Reparte los casilleros',
    intro: 'Antes de cada clic, calcula <code>código % 7</code>. Busca dos códigos que quieran la misma casilla.',
    opciones: [15, 24, 40, 53, 36, 21],
    operaciones: OPERACIONES,
    contiene: (d) => t.llamar('contiene', [d]),
    estado,
    reiniciar,
    ejecutar(op, dato) {
      const { devuelve, codigo } = correr(t, op, [dato]);
      const i = casillaDe(dato, SIETE);
      const choca = op === 'agregar' && !devuelve;
      const texto = `${op}(${dato}) devuelve ${devuelve}${choca ? ` · la casilla ${i} es de ${t.campos.casillas[i]}` : ''}`;
      const esta = t.campos.casillas[i] === dato;
      return { texto, codigo, estado: estado({ cuenta: operacion(dato, SIETE), mira: [[0, i]], ...(esta ? { activo: dato } : {}), ...(choca ? { fuera: { clave: dato, en: [0, i] }, activo: dato } : {}) }) };
    },
  };
}

const MODOS = { Encadenamiento: 'TablaEncadenada', 'Sondeo lineal': 'TablaSondeo' };

export function practicaColisiones(java) {
  let modo = 'Encadenamiento';
  let t;
  const reiniciar = () => { t = crearObjeto(java, MODOS[modo], camposTabla(SIETE), SIN_INDICE); for (const c of [15, 24]) t.llamar('agregar', [c]); };
  const estado = (mas) => ({
    tablas: [{ nombre: modo.toUpperCase(), largo: modo === 'Encadenamiento' ? 3 : 0, casillas: leerCasillas(t.campos.casillas), borradas: borradasDe(t.campos.casillas) }],
    ...mas,
  });
  reiniciar();
  return {
    titulo: 'Provoca choques',
    intro: '15, 36 y 8 quieren la casilla 1. Agrégalos con los dos métodos y compara cuántas veces hay que mirar.',
    modos: Object.keys(MODOS),
    get modo() { return modo; },
    cambiarModo(m) { modo = m; },
    opciones: [15, 36, 8, 24, 40, 53],
    operaciones: OPERACIONES,
    contiene: (d) => t.llamar('contiene', [d]),
    estado,
    reiniciar,
    ejecutar(op, dato) {
      const i = casillaDe(dato, SIETE);
      const antes = leerCasillas(t.campos.casillas)[i].map((x) => x.clave);
      const { devuelve, codigo } = correr(t, op, [dato]);
      const saltos = distintos(t.rastro.filter((r) => r.metodo === (op === 'agregar' && devuelve ? 'agregar' : 'buscar')).map((r) => r.i));
      const cadena = modo === 'Encadenamiento';
      const k = antes.indexOf(dato);
      const mirados = k < 0 ? antes.length : k + 1;
      const costo = cadena ? `compara ${plural(mirados, 'nodo', 'nodos')}` : `mira ${plural(saltos.length, 'casilla', 'casillas')}`;
      return {
        texto: `${op}(${dato}) devuelve ${devuelve} · ${costo}`,
        codigo,
        estado: estado({
          cuenta: operacion(dato, SIETE),
          mira: cadena ? [[0, i]] : saltos.map((s) => [0, s]),
          saltos: cadena ? [] : saltos,
          ...(op !== 'quitar' && t.llamar('contiene', [dato]) ? { activo: dato } : {}),
        }),
      };
    },
  };
}

/** La tabla se detiene después de mover cada código para que se vea el reparto. */
export function practicaCreciente(java) {
  let t;
  let pasos; // agregar() en pausa mientras se redimensiona
  let viejas; // cadenas antes de repartir
  let pendiente;
  function reiniciar() {
    t = crearObjeto(java, 'TablaCreciente', camposTabla(SIETE), SIN_INDICE);
    for (const c of [15, 36, 24, 40, 8]) t.llamar('agregar', [c]);
    pasos = null;
  }
  reiniciar();
  function estado(mas) {
    const casillas = leerCasillas(t.campos.casillas);
    if (!pasos) return { tablas: [{ nombre: 'TABLA CRECIENTE', largo: 3, casillas }], ...mas };
    const movidos = new Set(casillas.flat().map((x) => x.clave));
    return {
      tablas: [
        { nombre: 'VIEJAS', largo: 3, casillas: viejas.map((c) => c.map((x) => (movidos.has(x.clave) ? null : x))) },
        { nombre: 'CASILLAS', largo: 2, casillas },
      ],
      vars: { tamano: t.campos.tamano, 'viejas.length': viejas.length, 'casillas.length': casillas.length },
      ...mas,
    };
  }
  /** Avanza hasta que un nodo entra en su casilla nueva o hasta terminar. */
  function avanzar() {
    t.lineas.clear();
    for (;;) {
      const { done, value } = pasos.next();
      if (done) { pasos = null; return null; }
      if (value.metodo === 'redimensionar' && /^casillas\[\d+\] = /.test(value.texto)) return value.locales.actual.codigo;
      if (value.metodo === 'redimensionar' && value.texto.startsWith('casillas = ')) return 'nueva';
    }
  }
  const codigo = () => [[...t.lineas], []];
  const cargada = () => `${t.campos.tamano} de ${t.campos.casillas.length}`;
  return {
    titulo: 'Haz crecer la tabla',
    intro: 'Hay 5 códigos en 7 casillas. Agrega uno más y mueve los códigos a la tabla nueva; antes de cada clic, calcula <code>código % 14</code>.',
    opciones: [53, 21, 33, 9, 27, 15, 36, 24, 40, 8],
    operaciones: [{ id: 'agregar', conDato: true }, { id: 'contiene', conDato: true }, { id: 'mover', texto: 'Mover el siguiente código' }],
    puede: (op) => (op === 'mover') === Boolean(pasos),
    contiene: (d) => t.llamar('contiene', [d]),
    estado,
    reiniciar,
    ejecutar(op, dato) {
      const n = t.campos.casillas.length;
      if (op === 'contiene') {
        const r = correr(t, op, [dato]);
        return { texto: `contiene(${dato}) devuelve ${r.devuelve}`, codigo: r.codigo, estado: estado({ cuenta: operacion(dato, n), mira: [[0, dato % n]], ...(r.devuelve ? { activo: dato } : {}) }) };
      }
      if (op === 'agregar') {
        viejas = leerCasillas(t.campos.casillas);
        const estaba = t.llamar('contiene', [dato]);
        pendiente = dato;
        pasos = t.entrar('agregar', [dato]);
        if (avanzar() === 'nueva') return { texto: `agregar(${dato}) pasaría la carga de 0,75: se crea una tabla de ${n * 2}`, codigo: codigo(), estado: estado() };
        return { texto: `agregar(${dato}) devuelve ${!estaba} · ${cargada()}`, codigo: codigo(), estado: estado({ activo: dato, cuenta: operacion(dato, n) }) };
      }
      const movido = avanzar();
      const m = t.campos.casillas.length;
      if (movido === null) return { texto: `agregar(${pendiente}) devuelve true · ${cargada()}`, codigo: codigo(), estado: estado({ activo: pendiente, cuenta: operacion(pendiente, m) }) };
      const [antes, ahora] = [movido % viejas.length, movido % m];
      return {
        texto: `${movido} ${antes === ahora ? `sigue en la casilla ${ahora}` : `pasa de la casilla ${antes} a la ${ahora}`}`,
        codigo: codigo(),
        estado: estado({ activo: movido, cuenta: { texto: `${movido} % ${m} = ${ahora}`, en: [1, ahora] } }),
      };
    },
  };
}

export function practicaMapas(java) {
  let conjunto;
  let mapa;
  let interno;
  function reiniciar() {
    interno = crearObjeto(java, 'MapaHash', camposTabla(SIETE), SIN_INDICE);
    conjunto = crearObjeto(java, 'ConjuntoHash', { mapa: { put: (k, v) => interno.llamar('put', [k, v]), get: (k) => interno.llamar('get', [k]) } });
    mapa = crearObjeto(java, 'MapaHash', camposTabla(SIETE), SIN_INDICE);
    conjunto.llamar('add', [15]);
    mapa.llamar('put', [15, 1]);
  }
  reiniciar();
  const soloClaves = (casillas) => casillas.map((c) => c.map(({ clave }) => ({ clave, id: `asistencia ${clave}` })));
  const estado = (mas) => ({
    tablas: [
      { nombre: 'ASISTENCIA', largo: 2, casillas: soloClaves(leerCasillas(interno.campos.casillas)) },
      { nombre: 'PRÉSTAMOS', largo: 2, casillas: leerCasillas(mapa.campos.casillas).map((c) => c.map((x) => ({ ...x, id: `prestamos ${x.clave}` }))) },
    ],
    vars: { 'asistencia.size()': interno.campos.tamano, 'prestamos.size()': mapa.campos.tamano },
    ...mas,
  });
  return {
    titulo: 'Atiende la biblioteca',
    intro: '<code>add</code> anota quién vino. <code>prestar</code> suma un préstamo con <code>put</code> y <code>getOrDefault</code>. Repite un código en los dos y compara.',
    opciones: [15, 36, 24, 40, 53],
    operaciones: [{ id: 'add', conDato: true }, { id: 'prestar', conDato: true }, { id: 'get', conDato: true }],
    contiene: (d) => conjunto.llamar('contains', [d]),
    estado,
    reiniciar,
    ejecutar(op, dato) {
      const i = casillaDe(dato, SIETE);
      if (op === 'add') {
        interno.lineas.clear();
        const r = correr(conjunto, 'add', [dato]);
        return { texto: `asistencia.add(${dato}) devuelve ${r.devuelve}`, codigo: r.codigo, estado: estado({ activo: `asistencia ${dato}`, mira: [[0, i]] }) };
      }
      if (op === 'get') {
        const r = correr(mapa, 'get', [dato]);
        return { texto: `prestamos.get(${dato}) devuelve ${r.devuelve}`, codigo: r.codigo, estado: estado({ ...(r.devuelve === null ? {} : { activo: `prestamos ${dato}` }), mira: [[1, i]] }) };
      }
      const llevaba = mapa.llamar('getOrDefault', [dato, 0]);
      const r = correr(mapa, 'put', [dato, llevaba + 1]);
      return { texto: `prestamos.put(${dato}, ${llevaba} + 1)`, codigo: r.codigo, estado: estado({ activo: `prestamos ${dato}`, mira: [[1, i]] }) };
    },
  };
}

