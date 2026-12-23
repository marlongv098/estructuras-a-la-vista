import { FalloJava } from '../motor/mini-java.js';
import { conFactores, rama } from '../escenas/arbol.js';
import { crearNodoArbol, leerArbol, plantar } from './memoria-arbol.js';
import { crearObjeto } from './memoria-tabla.js';

const INICIAL = {
  ArbolBusqueda: rama(50, rama(30, rama(20), rama(40)), rama(70, null, rama(80))),
  ArbolAVL: rama(60, rama(50), rama(70)),
};
const TEXTOS = {
  ArbolBusqueda: {
    titulo: 'Inscribe y retira equipos',
    intro: 'Antes de agregar, predice de qué nodo va a colgar. Después elimina el 50 y mira quién toma su lugar.',
  },
  ArbolAVL: {
    titulo: 'Mantén el equilibrio',
    intro: 'Agrega el 30 y luego el 40. Cuando un factor llegue a 2 o −2 el método se detiene, para que predigas la rotación antes de ejecutarla.',
  },
};

/** Datos por los que pasa una búsqueda, desde la raíz. */
function bajar(nodo, dato) {
  const r = [];
  for (let n = nodo; n; n = dato < n.dato ? n.izquierdo : n.derecho) {
    r.push(n.dato);
    if (n.dato === dato) break;
  }
  return r;
}

/** Cada operación ejecuta el método de la clase. En un AVL se detiene antes de cada rotación. */
export function practicaBusqueda(java, clase) {
  const esAvl = clase === 'ArbolAVL';
  let a;
  let pasos; // operación detenida a la espera de una rotación
  let espera;
  const reiniciar = () => {
    a = crearObjeto(java, clase, { raiz: plantar(INICIAL[clase]) }, { crear: crearNodoArbol, profundo: true });
    pasos = null;
    espera = null;
  };
  reiniciar();

  const estado = (mas) => {
    const arbol = leerArbol(a.campos.raiz);
    return { ...(esAvl ? conFactores(arbol) : { arbol, compania: 'orden' }), punteros: { raiz: a.campos.raiz?.dato ?? null }, ...mas };
  };
  /** Sigue hasta la próxima rotación o hasta terminar. */
  function seguir() {
    a.lineas.clear();
    for (;;) {
      const { value, done } = pasos.next();
      if (done) { pasos = null; espera = null; return; }
      if (value.llama?.nombre.startsWith('rotar')) {
        espera = { metodo: value.llama.nombre, dato: value.llama.args[0].dato };
        return;
      }
    }
  }
  /** Lo que se cuenta después de una operación o de una rotación. */
  function contar(llamada, mas) {
    const codigo = [[...a.lineas], []];
    if (!espera) return { texto: llamada, codigo, estado: estado(mas) };
    const { metodo, dato } = espera;
    return { texto: `${llamada} · falta ${metodo}(${dato})`, codigo, estado: estado({ activo: dato, punteros: { rotar: dato } }) };
  }

  return {
    ...TEXTOS[clase],
    opciones: [10, 20, 30, 40, 50, 60, 70, 80, 90],
    get operaciones() {
      return [
        { id: 'agregar', conDato: true, nuevo: true },
        { id: 'eliminar', conDato: true },
        { id: 'buscar', conDato: true },
        ...(esAvl ? [{ id: 'rotar', texto: espera ? `${espera.metodo}(${espera.dato})` : 'Rotar' }] : []),
      ];
    },
    contiene: (d) => bajar(a.campos.raiz, d).at(-1) === d,
    puede: (op) => (op === 'rotar') === Boolean(espera),
    estado,
    reiniciar,
    ejecutar(op, dato) {
      if (op === 'rotar') {
        const { metodo, dato: nodo } = espera;
        seguir();
        return contar(`${metodo}(${nodo})`);
      }
      const llamada = `${op}(${dato})`;
      const camino = bajar(a.campos.raiz, dato);
      const estaba = camino.at(-1) === dato;
      if (op === 'buscar') {
        a.lineas.clear();
        const r = a.llamar('buscar', [dato]);
        const n = camino.length;
        return { texto: `${llamada} devuelve ${r} · mira ${n} ${n === 1 ? 'nodo' : 'nodos'}`, codigo: [[...a.lineas], []], estado: estado({ activo: r ? dato : undefined, via: camino.slice(1) }) };
      }
      pasos = a.entrar(op, [dato]);
      seguir();
      if (op === 'agregar') return contar(llamada, { activo: dato, via: bajar(a.campos.raiz, dato).slice(1) });
      return contar(estaba ? llamada : `${llamada} · no estaba`);
    },
  };
}

const CASOS = {
  'Cargado a la izquierda': rama(50, rama(30, rama(20, rama(10)), rama(40)), rama(60)),
  'Cargado a la derecha': rama(30, rama(20), rama(50, rama(40), rama(60, null, rama(70)))),
  'En zigzag': rama(60, rama(30, rama(20), rama(40, null, rama(50))), rama(70)),
  'En fila': rama(10, null, rama(20, null, rama(30, null, rama(40, null, rama(50))))),
};

/** El estudiante decide qué rotar; se ejecutan los métodos de RotacionesAVL. */
export function practicaRotar(java) {
  let modo = 'Cargado a la izquierda';
  let raiz;
  let o;
  const reiniciar = () => {
    raiz = plantar(CASOS[modo]);
    o = crearObjeto(java, 'RotacionesAVL', {}, { crear: crearNodoArbol });
  };
  reiniciar();
  const estado = (mas) => conFactores(leerArbol(raiz), mas);
  const datos = () => Object.keys(estado().fichas).map(Number);

  return {
    titulo: 'Rota hasta equilibrarlo',
    intro: 'Elige un nodo y hacia dónde rota. El objetivo es que ningún factor quede en rojo, con la menor cantidad de rotaciones.',
    rotuloModos: 'Árbol de partida',
    modos: Object.keys(CASOS),
    get modo() { return modo; },
    cambiarModo(m) { modo = m; },
    get opciones() { return datos(); },
    operaciones: [{ id: 'rotarDerecha', conDato: true }, { id: 'rotarIzquierda', conDato: true }],
    contiene: () => false,
    estado,
    reiniciar,
    ejecutar(op, dato) {
      let padre = null;
      let nodo = raiz;
      while (nodo.dato !== dato) { padre = nodo; nodo = dato < nodo.dato ? nodo.izquierdo : nodo.derecho; }
      const llamada = `${op}(${dato})`;
      o.lineas.clear();
      let sube;
      try {
        sube = o.llamar(op, [nodo]);
      } catch (e) {
        if (!(e instanceof FalloJava)) throw e;
        const lado = op === 'rotarDerecha' ? 'izquierdo' : 'derecho';
        return { texto: `${llamada}: ${dato} no tiene hijo ${lado}`, fallo: true, codigo: [[...o.lineas], []], estado: estado({ activo: dato }) };
      }
      if (!padre) raiz = sube;
      else if (dato < padre.dato) padre.izquierdo = sube;
      else padre.derecho = sube;
      raiz = plantar(leerArbol(raiz)); // pone al día las alturas de los de arriba
      const mal = estado().malas.length;
      return {
        texto: `${llamada} · ${mal ? `${mal} en rojo` : 'equilibrado'}`,
        codigo: [[...o.lineas], []],
        estado: estado({ activo: sube.dato }),
      };
    },
  };
}
