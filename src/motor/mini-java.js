// Intérprete de un subconjunto pequeño de Java: el que usan los métodos sobre
// nodos de este libro (asignaciones, if, while, return). Permite ejecutar línea
// por línea el código que se muestra y también el que arma el estudiante.
//
// Se espera una instrucción por línea y llaves siempre, como en java/.

const LIMITE = 400;
const TOKEN = /\s*(?:(\d+)|"([^"]*)"|([\p{L}_][\p{L}\w]*)|(&&|\|\||[=!<>]=|<>|[-+!<>().,]))/uy;

/** Error que tendría el programa en Java. `tipo` es «compila», «nulo» o «infinito». */
export class FalloJava extends Error {
  constructor(tipo, mensaje) { super(mensaje); this.tipo = tipo; }
}

function separar(texto) {
  const fichas = [];
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < texto.trimEnd().length) {
    const desde = TOKEN.lastIndex;
    const m = TOKEN.exec(texto);
    if (!m) throw new Error(`No se entiende «${texto.slice(desde)}»`);
    if (m[1] !== undefined) fichas.push({ valor: Number(m[1]) });
    else if (m[2] !== undefined) fichas.push({ valor: m[2] });
    else fichas.push({ t: m[3] ?? m[4], nombre: Boolean(m[3]) });
  }
  return fichas;
}

const CONSTANTES = { null: null, true: true, false: false };
const BINARIOS = [
  [['||', (a, b) => a() || b()]],
  [['&&', (a, b) => a() && b()]],
  [['==', (a, b) => a() === b()], ['!=', (a, b) => a() !== b()]],
  [['<=', (a, b) => a() <= b()], ['>=', (a, b) => a() >= b()], ['<', (a, b) => a() < b()], ['>', (a, b) => a() > b()]],
  [['+', (a, b) => a() + b()], ['-', (a, b) => a() - b()]],
];

/** Convierte una expresión en una función del entorno. */
function expresion(texto) {
  const f = separar(texto);
  let i = 0;
  const es = (t) => f[i]?.t === t;
  const pedir = (t) => { if (!es(t)) throw new Error(`Falta ${t} en «${texto}»`); i += 1; };

  function binario(nivel) {
    if (nivel === BINARIOS.length) return unario();
    let izq = binario(nivel + 1);
    for (let op; (op = BINARIOS[nivel].find(([s]) => es(s)));) {
      i += 1;
      const a = izq;
      const b = binario(nivel + 1);
      izq = { leer: (e) => op[1](() => a.leer(e), () => b.leer(e)), texto: '' };
    }
    return izq;
  }
  function unario() {
    if (!es('!')) return postfijo();
    i += 1;
    const a = unario();
    return { leer: (e) => !a.leer(e), texto: '' };
  }
  function postfijo() {
    let a = primario();
    while (es('.')) {
      const base = a;
      const campo = f[i + 1].t;
      i += 2;
      const seguro = (e) => {
        const v = base.leer(e);
        if (v === null || v === undefined) throw new FalloJava('nulo', `${base.texto} es null y se le pide .${campo}`);
        return v;
      };
      if (es('(')) {
        const args = argumentos();
        if (campo !== 'equals') throw new Error(`Método desconocido: ${campo}`);
        a = { leer: (e) => seguro(e) === args[0].leer(e), texto: '' };
      } else {
        a = { leer: (e) => seguro(e)[campo], texto: `${base.texto}.${campo}` };
      }
    }
    return a;
  }
  function argumentos() {
    pedir('(');
    const args = [];
    while (!es(')')) { args.push(binario(0)); if (es(',')) i += 1; }
    pedir(')');
    return args;
  }
  function primario() {
    if (es('(')) { i += 1; const a = binario(0); pedir(')'); return a; }
    const x = f[i];
    i += 1;
    if (!x) throw new Error(`Expresión incompleta: «${texto}»`);
    if ('valor' in x) return { leer: () => x.valor, texto: String(x.valor) };
    if (x.t === 'new') {
      i += 1; // Nodo
      pedir('<>');
      const [dato] = argumentos();
      return { leer: (e) => e.crear(dato.leer(e)), texto: 'nuevo nodo' };
    }
    if (x.t === 'Objects') {
      i += 2; // .equals
      const [a, b] = argumentos();
      return { leer: (e) => a.leer(e) === b.leer(e), texto: '' };
    }
    if (x.t in CONSTANTES) return { leer: () => CONSTANTES[x.t], texto: x.t };
    if (!x.nombre) throw new Error(`No se esperaba ${x.t} en «${texto}»`);
    return { leer: (e) => ambito(e, x.t)[x.t], texto: x.t };
  }

  const r = binario(0);
  if (i < f.length) throw new Error(`Sobra texto en «${texto}»`);
  return r;
}

function ambito(e, nombre) {
  if (nombre in e.locales) return e.locales;
  if (nombre in e.campos) return e.campos;
  throw new FalloJava('compila', `${nombre} se usa antes de declararse`);
}

/** Lee instrucciones hasta la llave que cierra. Devuelve [instrucciones, línea siguiente]. */
function bloque(lineas, i) {
  const salida = [];
  while (i < lineas.length) {
    const l = lineas[i].trim();
    let m;
    if (l.startsWith('}')) return [salida, i];
    if (!l) i += 1;
    else if ((m = l.match(/^while \((.*)\) \{$/))) {
      const [cuerpo, fin] = bloque(lineas, i + 1);
      salida.push({ tipo: 'while', linea: i, cond: expresion(m[1]), cuerpo });
      i = fin + 1;
    } else if ((m = l.match(/^if \((.*)\) \{$/))) {
      const [cuerpo, fin] = bloque(lineas, i + 1);
      const paso = { tipo: 'if', linea: i, cond: expresion(m[1]), cuerpo, sino: [] };
      i = fin + 1;
      if (lineas[fin].trim() === '} else {') {
        const [sino, otro] = bloque(lineas, fin + 1);
        paso.sino = sino;
        i = otro + 1;
      }
      salida.push(paso);
    } else {
      if ((m = l.match(/^return ?(.*);$/))) salida.push({ tipo: 'return', linea: i, valor: m[1] ? expresion(m[1]) : null });
      else if ((m = l.match(/^(\w+)(\+\+|--);$/))) salida.push({ tipo: 'cuenta', linea: i, nombre: m[1], suma: m[2] === '++' ? 1 : -1 });
      else if ((m = l.match(/^(?:(Nodo<\w+>|int|boolean|T) )?([\p{L}\w.]+) = (.*);$/u))) {
        const partes = m[2].split('.');
        const campo = partes.pop();
        salida.push({ tipo: 'asigna', linea: i, declara: Boolean(m[1]), destino: partes.length ? expresion(partes.join('.')) : null, campo, lugar: m[2], valor: expresion(m[3]) });
      } else throw new Error(`Línea no admitida: ${l}`);
      i += 1;
    }
  }
  return [salida, i];
}

const decir = (v) => (v !== null && typeof v === 'object' ? v.nombre : String(v));

function* correr(pasos, e, dentro = false) {
  const propias = [];
  try {
    for (const p of pasos) {
      if (p.tipo === 'while') {
        for (;;) {
          contar(e);
          const si = p.cond.leer(e);
          yield { linea: p.linea, texto: si ? 'Se cumple: entra al ciclo' : 'No se cumple: sale del ciclo' };
          if (!si) break;
          const r = yield* correr(p.cuerpo, e, true);
          if (r) return r;
        }
      } else if (p.tipo === 'if') {
        contar(e);
        const si = p.cond.leer(e);
        yield { linea: p.linea, texto: si ? 'La condición se cumple' : 'La condición no se cumple' };
        const r = yield* correr(si ? p.cuerpo : p.sino, e, true);
        if (r) return r;
      } else if (p.tipo === 'return') {
        const valor = p.valor ? p.valor.leer(e) : undefined;
        yield { linea: p.linea, texto: valor === undefined ? 'Termina' : `Devuelve ${decir(valor)}`, devuelve: valor };
        return { valor };
      } else if (p.tipo === 'cuenta') {
        const donde = ambito(e, p.nombre);
        donde[p.nombre] += p.suma;
        yield { linea: p.linea, texto: `${p.nombre} = ${donde[p.nombre]}` };
      } else {
        const valor = p.valor.leer(e);
        if (p.destino) {
          const nodo = p.destino.leer(e);
          if (!nodo) throw new FalloJava('nulo', `${p.destino.texto} es null y se le pide .${p.campo}`);
          nodo[p.campo] = valor;
        } else if (p.declara) {
          e.locales[p.campo] = valor;
          propias.push(p.campo);
        } else ambito(e, p.campo)[p.campo] = valor;
        yield { linea: p.linea, texto: `${p.lugar} = ${decir(valor)}` };
      }
    }
    return null;
  } finally {
    // Las variables declaradas dentro de unas llaves dejan de existir al salir.
    if (dentro) for (const n of propias) delete e.locales[n];
  }
}
function contar(e) {
  e.pasos = (e.pasos ?? 0) + 1;
  if (e.pasos > LIMITE) throw new FalloJava('infinito', 'El ciclo no termina nunca');
}

/**
 * Prepara un método, con o sin encabezado, para ejecutarlo sobre un entorno
 * { campos, locales, crear(dato) }. Devuelve un generador que entrega
 * { linea, texto } después de cada línea.
 */
export function ejecutar(lineas, entorno) {
  const conCabeza = /^\s*public .*\{$/.test(lineas[0]);
  const cuerpo = conCabeza ? ['', ...lineas.slice(1)] : lineas;
  const [pasos] = bloque(cuerpo, 0);
  return correr(pasos, entorno);
}
