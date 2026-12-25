// Intérprete de un subconjunto pequeño de Java: el que usan los métodos de este
// libro (asignaciones, arreglos, if, while, for, return, llamadas). Permite ejecutar línea
// por línea el código que se muestra y también el que arma el estudiante.
//
// Se espera una instrucción por línea y llaves siempre, como en java/.

const LIMITE = 2000;
const TOKEN = /\s*(?:(\d+(?:\.\d+)?)|"([^"]*)"|([\p{L}_][\p{L}\w]*)|(&&|\|\||[=!<>]=|<>|[-+*/%!<>().,[\]]))/uy;

/** Error que tendría el programa en Java. `tipo` es «compila», «nulo», «limites», «vacia», «excepcion», «infinito» o «desborda». */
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
    if (m[1] !== undefined) fichas.push({ valor: Number(m[1]), real: m[1].includes('.') });
    else if (m[2] !== undefined) fichas.push({ valor: m[2] });
    else fichas.push({ t: m[3] ?? m[4], nombre: Boolean(m[3]) });
  }
  return fichas;
}

const CONSTANTES = { null: null, true: true, false: false };
/** Como en Java, comparar un Integer null con un número falla. */
function igual(a, b, x, y) {
  const [v, w] = [a(), b()];
  for (const [uno, otro, lado] of [[v, w, x], [w, v, y]]) {
    if (uno === null && typeof otro === 'number' && lado.texto !== 'null') throw new FalloJava('nulo', `${lado.texto} es null y se compara con un número`);
  }
  return v === w;
}
/** Entre enteros se descarta la parte decimal. */
const dividir = (a, b, x, y) => (x.real || y.real ? a() / b() : Math.trunc(a() / b()) + 0);
const BINARIOS = [
  [['||', (a, b) => a() || b()]],
  [['&&', (a, b) => a() && b()]],
  [['==', igual], ['!=', (a, b, x, y) => !igual(a, b, x, y)]],
  [['<=', (a, b) => a() <= b()], ['>=', (a, b) => a() >= b()], ['<', (a, b) => a() < b()], ['>', (a, b) => a() > b()]],
  [['+', (a, b) => a() + b()], ['-', (a, b) => a() - b()]],
  [['*', (a, b) => a() * b()], ['%', (a, b) => (a() % b()) + 0], ['/', dividir]], // + 0 evita el -0 de JavaScript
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
      izq = { leer: (e) => op[1](() => a.leer(e), () => b.leer(e), a, b), texto: '' };
    }
    return izq;
  }
  function unario() {
    if (es('-')) {
      i += 1;
      const a = unario();
      return { leer: (e) => -a.leer(e), texto: `-${a.texto}` };
    }
    if (!es('!')) return postfijo();
    i += 1;
    const a = unario();
    return { leer: (e) => !a.leer(e), texto: '' };
  }
  function postfijo() {
    let a = primario();
    while (es('.') || es('[')) {
      const base = a;
      if (es('[')) {
        i += 1;
        const k = binario(0);
        pedir(']');
        a = { leer: (e) => { const t = base.leer(e); return t[dentroDe(t, k.leer(e))]; }, texto: `${base.texto}[${k.texto}]` };
        continue;
      }
      const campo = f[i + 1].t;
      i += 2;
      const seguro = (e) => {
        const v = base.leer(e);
        if (v === null || v === undefined) throw new FalloJava('nulo', `${base.texto} es null y se le pide .${campo}`);
        return v;
      };
      if (es('(')) {
        const args = argumentos();
        a = { leer: (e) => llamarEn(seguro(e), campo, args.map((x) => x.leer(e))), texto: '' };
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
    if ('valor' in x) return { leer: () => x.valor, texto: String(x.valor), real: x.real };
    if (x.t === 'new') {
      const clase = f[i].t;
      i += 1;
      if (es('[')) {
        i += 1;
        const n = binario(0);
        pedir(']');
        return { leer: (e) => Array(n.leer(e)).fill({ int: 0, boolean: false }[clase] ?? null), texto: 'tabla nueva' };
      }
      if (es('<>')) i += 1;
      const datos = argumentos();
      if (clase === 'PriorityQueue') return { leer: () => crearMonticulo(datos[0]?.leer() === 'mayor'), texto: 'montículo nuevo' };
      if (clase === 'ArrayList') return { leer: (e) => crearLista('salida', [...(datos[0]?.leer(e).datos ?? [])]), texto: 'lista nueva' };
      if (clase === 'ArrayDeque') return { leer: () => crearLista('cola vacía'), texto: 'cola nueva' };
      return { leer: (e) => (e.clases?.[clase] ?? e.crear)(...datos.map((d) => d.leer(e))), texto: 'nuevo nodo' };
    }
    if (x.t === 'Arrays') {
      i += 2; // .fill
      const [a, b] = argumentos();
      return { leer: (e) => a.leer(e).fill(b.leer(e)), texto: '' };
    }
    if (x.t === 'Objects') {
      i += 2; // .equals
      const [a, b] = argumentos();
      return { leer: (e) => a.leer(e) === b.leer(e), texto: '' };
    }
    if (x.t === 'Collections') {
      const cual = f[i + 1].t;
      i += 2;
      const [a] = argumentos();
      if (cual === 'sort') return { leer: (e) => a.leer(e).datos.sort((x, y) => orden(x) - orden(y)), texto: '' };
      return { leer: () => 'mayor', texto: '' }; // reverseOrder
    }
    if (x.t === 'Math') {
      const cual = f[i + 1].t;
      i += 2;
      const [a, b] = argumentos();
      if (cual === 'max') return { leer: (e) => Math.max(a.leer(e), b.leer(e)), texto: '' };
      return { leer: (e) => { const n = b.leer(e); return ((a.leer(e) % n) + n) % n; }, texto: '' };
    }
    if (x.nombre && es('(')) {
      const args = argumentos();
      return { leer: (e) => e.llamar(x.t, args.map((a) => a.leer(e))), texto: '' };
    }
    if (x.t in CONSTANTES) return { leer: () => CONSTANTES[x.t], texto: x.t };
    if (!x.nombre) throw new Error(`No se esperaba ${x.t} en «${texto}»`);
    return { leer: (e) => ambito(e, x.t)[x.t], texto: x.t };
  }

  const r = binario(0);
  if (i < f.length) throw new Error(`Sobra texto en «${texto}»`);
  return r;
}

/** Lista de Java con los métodos que usa el libro. Sirve también de cola y de pila. */
export function crearLista(nombre, datos = []) {
  return {
    nombre,
    datos,
    add: (x) => { datos.push(x); return true; },
    addLast: (x) => { datos.push(x); },
    addFirst: (x) => { datos.unshift(x); },
    push: (x) => { datos.unshift(x); },
    pop() {
      if (!datos.length) throw new FalloJava('vacia', 'la pila está vacía');
      return datos.shift();
    },
    get(i) { return datos[dentroDe(datos, i)]; },
    contains: (x) => datos.includes(x),
    size: () => datos.length,
    [Symbol.iterator]: () => datos.values(),
    poll: () => datos.shift() ?? null,
    pollFirst: () => datos.shift() ?? null,
    pollLast: () => datos.pop() ?? null,
    isEmpty: () => datos.length === 0,
  };
}

/** Lo que se compara de un objeto: su prioridad si es Comparable, o el dato que guarda. */
const orden = (x) => x?.prioridad ?? x?.dato ?? x;

/** Como PriorityQueue: el mismo orden interno, con el menor (o el mayor) en la casilla 0. */
export function crearMonticulo(mayor = false, datos = []) {
  const antes = (a, b) => (mayor ? orden(a) > orden(b) : orden(a) < orden(b));
  const cambiar = (i, j) => { [datos[i], datos[j]] = [datos[j], datos[i]]; };
  return {
    nombre: 'monticulo',
    datos,
    add(x) {
      let i = datos.push(x) - 1;
      for (let p; i > 0 && antes(datos[i], datos[p = (i - 1) >> 1]); i = p) cambiar(i, p);
      return true;
    },
    poll() {
      if (!datos.length) return null;
      cambiar(0, datos.length - 1);
      const sale = datos.pop();
      for (let i = 0, h; (h = 2 * i + 1) < datos.length; i = h) {
        if (h + 1 < datos.length && antes(datos[h + 1], datos[h])) h += 1;
        if (!antes(datos[h], datos[i])) break;
        cambiar(i, h);
      }
      return sale;
    },
    peek: () => datos[0] ?? null,
    size: () => datos.length,
    isEmpty: () => datos.length === 0,
  };
}

/** Posición ya revisada de un arreglo. */
function dentroDe(arreglo, k) {
  if (!Number.isInteger(k) || k < 0 || k >= arreglo.length) throw new FalloJava('limites', `se pide la casilla ${k} y van de 0 a ${arreglo.length - 1}`);
  return k;
}

function llamarEn(objeto, metodo, args) {
  if (metodo === 'equals') return objeto === args[0];
  if (metodo === 'hashCode' && Number.isInteger(objeto)) return objeto;
  if (typeof objeto[metodo] !== 'function') throw new Error(`Método desconocido: ${metodo}`);
  return objeto[metodo](...args);
}

function ambito(e, nombre) {
  if (nombre in e.locales) return e.locales;
  if (nombre in e.campos) return e.campos;
  throw new FalloJava('compila', `${nombre} se usa antes de declararse`);
}

const ASIGNA = /^(?:((?:Nodo(?:<[^>]*>)?|(?:Queue|Deque)<(?:Nodo<\w+>|\w+)>|(?:PriorityQueue|List)<\w+>|Frente|Arista|UnionFind|int|boolean|Integer|String|T|K|V)(?:\[\])?) )?([\p{L}\w.]+(?:\[\w+\](?=\[))?)(?:\[([^\]]+)\])? = (.*);$/u;

/** Argumentos sin llamadas ni comas por dentro. */
const lista = (texto) => (texto ? texto.split(', ').map(expresion) : []);
/** Si la expresión es solo una llamada a un método de la clase, la separa para poder entrar en ella. */
function llamadaPropia(texto) {
  const m = texto.match(/^(\w+)\(([^()]*)\)$/);
  return m && { nombre: m[1], args: lista(m[2]) };
}

function asignacion(l, linea) {
  const m = l.match(ASIGNA);
  if (!m) return null;
  const [, tipo, lugar, casilla, valor] = m;
  const paso = { tipo: 'asigna', linea, declara: Boolean(tipo), lugar, valor: expresion(valor) };
  paso.propia = llamadaPropia(valor);
  if (casilla) return { ...paso, arreglo: expresion(lugar), casilla: expresion(casilla) };
  const partes = lugar.split('.');
  const campo = partes.pop();
  return { ...paso, campo, destino: partes.length ? expresion(partes.join('.')) : null };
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
    } else if ((m = l.match(/^for \((.+)\) \{$/))) {
      const [cuerpo, fin] = bloque(lineas, i + 1);
      const [inicio, cond, avance] = m[1].split('; ');
      const cada = m[1].match(/^\w+ (\w+) : (.*)$/);
      salida.push(cada
        ? { tipo: 'cada', linea: i, nombre: cada[1], datos: expresion(cada[2]), cuerpo }
        : { tipo: 'for', linea: i, inicio: asignacion(`${inicio};`, i), cond: expresion(cond), nombre: avance.slice(0, -2), suma: avance.endsWith('--') ? -1 : 1, cuerpo });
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
      if ((m = l.match(/^return ?(.*);$/))) salida.push({ tipo: 'return', linea: i, valor: m[1] ? expresion(m[1]) : null, propia: llamadaPropia(m[1]) });
      else if ((m = l.match(/^(\w+)(\+\+|--);$/))) salida.push({ tipo: 'cuenta', linea: i, nombre: m[1], suma: m[2] === '++' ? 1 : -1 });
      else if ((m = asignacion(l, i))) salida.push(m);
      else if ((m = l.match(/^throw new (\w+)\((.*)\);$/))) salida.push({ tipo: 'lanza', linea: i, clase: m[1], mensaje: m[2] });
      else if ((m = l.match(/^(\w+)\(([^()]*)\);$/))) salida.push({ tipo: 'metodo', linea: i, nombre: m[1], args: lista(m[2]) });
      else if (/^\w+\.\w+\(.*\);$/.test(l)) salida.push({ tipo: 'llamada', linea: i, texto: l.slice(0, -1), llamada: expresion(l.slice(0, -1)) });
      else throw new Error(`Línea no admitida: ${l}`);
      i += 1;
    }
  }
  return [salida, i];
}

function decir(v) {
  if (Array.isArray(v)) return `tabla de ${v.length}`;
  return v !== null && typeof v === 'object' ? v.nombre : String(v);
}

/** Paso que anuncia la entrada a un método. Las listas no se nombran: siempre es la misma. */
const llamada = (linea, nombre, args) => ({ linea, texto: `Llama a ${nombre}(${args.filter((a) => !a?.datos).map(decir).join(', ')})`, llama: { nombre, args } });

function* entrarEn(p, e) {
  const args = p.propia.args.map((a) => a.leer(e));
  yield llamada(p.linea, p.propia.nombre, args);
  return yield* e.entrar(p.propia.nombre, args);
}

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
      } else if (p.tipo === 'for') {
        e.locales[p.nombre] = p.inicio.valor.leer(e);
        for (; ; e.locales[p.nombre] += p.suma) {
          contar(e);
          const si = p.cond.leer(e);
          yield { linea: p.linea, texto: si ? `${p.nombre} = ${e.locales[p.nombre]}: entra al ciclo` : 'Sale del ciclo' };
          if (!si) break;
          const r = yield* correr(p.cuerpo, e, true);
          if (r) return r;
        }
        delete e.locales[p.nombre];
      } else if (p.tipo === 'cada') {
        for (const dato of p.datos.leer(e)) {
          contar(e);
          e.locales[p.nombre] = dato;
          yield { linea: p.linea, texto: `${p.nombre} = ${decir(dato)}` };
          const r = yield* correr(p.cuerpo, e, true);
          if (r) return r;
        }
        delete e.locales[p.nombre];
      } else if (p.tipo === 'metodo') {
        const args = p.args.map((a) => a.leer(e));
        yield llamada(p.linea, p.nombre, args);
        yield* e.entrar(p.nombre, args);
      } else if (p.tipo === 'lanza') {
        yield { linea: p.linea, texto: `Lanza ${p.clase}` };
        throw new FalloJava('excepcion', `${p.clase}: ${p.mensaje}`);
      } else if (p.tipo === 'llamada') {
        p.llamada.leer(e);
        yield { linea: p.linea, texto: p.texto };
      } else if (p.tipo === 'if') {
        contar(e);
        const si = p.cond.leer(e);
        yield { linea: p.linea, texto: si ? 'La condición se cumple' : 'La condición no se cumple' };
        const r = yield* correr(si ? p.cuerpo : p.sino, e, true);
        if (r) return r;
      } else if (p.tipo === 'return') {
        let valor;
        if (p.propia && e.profundo) valor = yield* entrarEn(p, e);
        else if (p.valor) valor = p.valor.leer(e);
        yield { linea: p.linea, texto: valor === undefined ? 'Termina' : `Devuelve ${decir(valor)}`, devuelve: valor };
        return { valor };
      } else if (p.tipo === 'cuenta') {
        const donde = ambito(e, p.nombre);
        donde[p.nombre] += p.suma;
        yield { linea: p.linea, texto: `${p.nombre} = ${donde[p.nombre]}` };
      } else {
        let valor;
        if (p.propia && e.profundo) valor = yield* entrarEn(p, e);
        else valor = p.valor.leer(e);
        let { lugar } = p;
        if (p.arreglo) {
          const arreglo = p.arreglo.leer(e);
          const k = dentroDe(arreglo, p.casilla.leer(e));
          arreglo[k] = valor;
          lugar = `${lugar}[${k}]`;
        } else if (p.destino) {
          const nodo = p.destino.leer(e);
          if (!nodo) throw new FalloJava('nulo', `${p.destino.texto} es null y se le pide .${p.campo}`);
          nodo[p.campo] = valor;
        } else if (p.declara) {
          e.locales[p.campo] = valor;
          propias.push(p.campo);
        } else ambito(e, p.campo)[p.campo] = valor;
        yield { linea: p.linea, texto: `${lugar} = ${decir(valor)}` };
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
 * { campos, locales, crear(dato), clases }. `clases` dice cómo se construye cada una, si hay varias. Si el método llama a otros de su clase, el
 * entorno trae llamar(nombre, args), que da el resultado, y entrar(nombre, args),
 * que entrega sus pasos. Con `profundo: true` también se entra, paso a paso, en
 * las llamadas cuyo resultado se guarda o se devuelve. Devuelve un generador que entrega
 * { linea, texto } después de cada línea.
 */
export function ejecutar(lineas, entorno) {
  const conCabeza = /^\s*(public|private) .*\{$/.test(lineas[0]);
  const cuerpo = conCabeza ? ['', ...lineas.slice(1)] : lineas;
  const [pasos] = bloque(cuerpo, 0);
  return correr(pasos, entorno);
}
