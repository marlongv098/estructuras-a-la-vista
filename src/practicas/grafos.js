import { listasDe, mismaArista, SENDEROS, sin, tablaArreglos, tablaListas, tablaMatriz, UNA_VIA, V } from '../escenas/grafo.js';
import { camposGrafo, CLASES, crearGrafo, crearGrafoPesos, crearListas } from './memoria-grafo.js';
import { crearObjeto } from './memoria-tabla.js';

/* 6.1: cada operación ejecuta el método de GrafoMatriz o de GrafoListas. */
const PAREJAS = ['0, 1', '0, 2', '1, 3', '2, 3', '2, 4', '3, 5', '4, 5', '5, 6', '1, 2', '3, 4'];
export function practicaGrafos(java) {
  const MODOS = ['Matriz', 'Listas', 'Matriz dirigida', 'Listas dirigidas'];
  let modo = MODOS[0];
  let aristas;
  let o;
  const dirigido = () => modo.includes('dirigida');
  const matricial = () => modo.startsWith('Matriz');
  function reiniciar() {
    aristas = SENDEROS.slice(0, 4);
    if (matricial()) {
      const matriz = Array.from({ length: V }, () => Array(V).fill(0));
      for (const [a, b] of aristas) { matriz[a][b] = 1; if (!dirigido()) matriz[b][a] = 1; }
      o = crearObjeto(java, 'GrafoMatriz', { matriz, dirigido: dirigido() });
    } else o = crearObjeto(java, 'GrafoListas', { listas: crearListas(aristas, dirigido()), dirigido: dirigido() });
  }
  reiniciar();
  const estado = ({ on, mira, ...mas } = {}) => ({
    aristas: [...aristas],
    dirigido: dirigido(),
    // Las listas se leen del objeto: guardan el orden en que se agregaron.
    tabla: matricial() ? tablaMatriz(aristas, { dirigido: dirigido(), on, mira }) : tablaListas(o.campos.listas.datos.map((l) => [...l.datos]), { on, mira }),
    ...mas,
  });
  const par = (d) => d.split(', ').map(Number);
  return {
    titulo: 'Dos memorias para un grafo',
    intro: 'Agrega senderos y mira qué cambia en la memoria. Prueba lo mismo con listas y con senderos de un solo sentido. Antes de cada <code>hayArista(b, a)</code>, predice la respuesta.',
    rotuloModos: 'Representación',
    modos: MODOS,
    get modo() { return modo; },
    cambiarModo(m) { modo = m; },
    opciones: PAREJAS,
    operaciones: [
      { id: 'agregarArista', conDato: true, nuevo: true, texto: (d) => `agregarArista(${d})` },
      { id: 'hayArista', conDato: true, texto: (d) => `hayArista(${d})` },
      { id: 'alReves', conDato: true, texto: (d) => `hayArista(${par(d).reverse().join(', ')})` },
      { id: 'vecinos', conDato: true, texto: (d) => `vecinos(${par(d)[0]})` },
    ],
    contiene: (d) => aristas.some((x) => mismaArista(x, par(d))),
    estado,
    reiniciar,
    ejecutar(op, d) {
      const [a, b] = op === 'alReves' ? par(d).reverse() : par(d);
      const metodo = op === 'alReves' ? 'hayArista' : op;
      const args = op === 'vecinos' ? [a] : [a, b];
      o.lineas.clear();
      const r = o.llamar(metodo, args);
      const codigo = [[...o.lineas], []];
      const llamada = `${metodo}(${args.join(', ')})`;
      if (op === 'agregarArista') {
        aristas.push([a, b]);
        return { texto: `${llamada} · ${dirigido() ? 'una anotación' : 'dos anotaciones'}`, codigo, estado: estado({ activo: [a, b], via: [[a, b]], punteros: { a, b }, on: dirigido() ? [[a, b]] : [[a, b], [b, a]] }) };
      }
      if (op === 'vecinos') {
        const n = r.datos.length;
        const costo = matricial() ? `revisa ${V} casillas` : `la lista ya tiene ${n === 1 ? '1 vecino' : `${n} vecinos`}`;
        return { texto: `${llamada} devuelve [${r.datos.join(', ')}] · ${costo}`, codigo, estado: estado({ activo: a, visto: [...r.datos], punteros: { v: a }, mira: a, on: r.datos.map((w) => [a, w]) }) };
      }
      const miradas = matricial() ? 1 : r ? o.campos.listas.get(a).datos.indexOf(b) + 1 : o.campos.listas.get(a).size();
      return { texto: `${llamada} devuelve ${r} · mira ${miradas} ${miradas === 1 ? 'casilla' : 'casillas'}`, codigo, estado: estado({ activo: [a, b], punteros: { a, b }, via: r ? [[a, b]] : [], mira: a, on: r || matricial() ? [[a, b]] : [] }) };
    },
  };
}

/** Vértices de las llamadas abiertas. El primero puede repetirse: el ciclo y su primera llamada usan el mismo v. */
const seguidas = (o) => o.llamadas.map((l) => l.v).filter((v, i, l) => v < V && v !== l[i - 1]);

/**
 * 6.2 a 6.9: ejecuta un método línea por línea o hasta que cambie un vértice.
 *
 * Caso: { clase, metodo, args?, aristas?, cerradas?, dirigido?, antes?: [metodo, args], ver(o, locales) }
 * Con `pesos` el método recibe un GrafoPesos; `campos` cambia los del objeto y `clases`, cómo se construyen otras.
 * `ver` da lo propio del algoritmo; `antes` se ejecuta sin mostrarlo.
 */
export function practicaRecorrido(java, { titulo, intro, casos, ronda }) {
  let elegido = Object.keys(casos)[0];
  let o;
  let pasos;
  let actual;
  let fin;
  let arbol;

  function dibujar(p) {
    const { aristas = SENDEROS, cerradas, dirigido, pesos, ver } = casos[elegido];
    const pila = seguidas(o);
    pila.forEach((v, i) => { if (i && !arbol.some((x) => mismaArista(x, [pila[i - 1], v]))) arbol.push([pila[i - 1], v]); });
    const { v, w, ...locales } = p?.locales ?? {};
    const punteros = Object.fromEntries(Object.entries({ v, w }).filter(([, x]) => x >= 0 && x < V));
    const vars = Object.fromEntries(Object.entries(locales).filter(([, x]) => typeof x !== 'object'));
    const { mira = v, ...propio } = ver(o, locales, fin);
    return {
      aristas, cerradas, dirigido, pesos, arbol: [...arbol], pila, compania: 'llamadas', punteros, vars,
      ...(v in LISTOS ? { activo: v } : {}),
      ...(w in LISTOS && v !== w && listasDe(aristas, dirigido)[v]?.includes(w) ? { via: [[v, w]] } : {}),
      ...propio,
      tabla: propio.tabla ?? tablaArreglos(propio.arreglos, { mira }),
    };
  }
  const huella = (e) => JSON.stringify([e.fichas, e.salida, e.cambio]);
  function reiniciar() {
    const { clase, metodo, args = [], aristas = SENDEROS, dirigido, pesos, campos, clases, antes } = casos[elegido];
    const grafo = pesos ? crearGrafoPesos(aristas, pesos, dirigido) : crearGrafo(aristas, dirigido);
    o = crearObjeto(java, clase, { ...camposGrafo(), ...campos?.() }, { profundo: true, clases: { ...CLASES, ...clases } });
    if (antes) o.llamar(antes[0], [grafo, ...antes[1]]);
    pasos = o.entrar(metodo, metodo === 'camino' ? args : [grafo, ...args]);
    fin = false;
    arbol = [];
    actual = dibujar(null);
  }
  reiniciar();
  return {
    titulo,
    intro,
    registro: 'Líneas ejecutadas',
    opciones: Object.keys(casos),
    operaciones: [{ id: 'linea', texto: 'Ejecutar la siguiente línea' }, { id: 'edificio', texto: 'Ir al próximo cambio' }, ...(ronda ? [{ id: 'ronda', texto: ronda.texto }] : [])],
    contiene: () => false,
    terminada: () => fin,
    estado: () => actual,
    elegir(nombre) { elegido = nombre; reiniciar(); },
    reiniciar,
    ejecutar(op) {
      const antes = huella(actual);
      const vuelta = actual.vars?.[ronda?.variable];
      let r;
      do {
        r = pasos.next();
        fin = r.done;
        const { salida, activo, via } = actual;
        actual = dibujar(fin ? null : r.value);
        // El camino encontrado se sigue viendo al terminar.
        if (fin && casos[elegido].metodo === 'camino') Object.assign(actual, { salida, activo, via });
      } while (!fin && ((op === 'edificio' && huella(actual) === antes) || (op === 'ronda' && actual.vars[ronda.variable] === vuelta)));
      const valor = r.value?.datos ? `[${r.value.datos.join(', ')}]` : r.value;
      if (fin) return { texto: valor === undefined ? 'Terminó' : `Terminó: devuelve ${valor}`, estado: { ...actual, pila: [] }, codigo: [[], []] };
      return { texto: r.value.texto.replace('cola vacía', 'vacía').replace(/ = salida$/, ' = lista nueva'), estado: actual, codigo: [[r.value.linea], []] };
    },
  };
}
const LISTOS = Object.fromEntries(Array.from({ length: V }, (_, v) => [v, true]));

export const donde = (l, prueba) => l.flatMap((x, v) => (prueba(x) ? [v] : []));
export const fichasDe = (l, prueba) => Object.fromEntries(donde(l, prueba).map((v) => [v, l[v]]));

const verBfs = (o, { cola, camino }) => {
  const { distancia, anterior } = o.campos;
  // Antes de Arrays.fill todo está en cero y todavía no significa nada.
  const llegados = anterior.includes(-1) && distancia.includes(0) ? donde(distancia, (d) => d >= 0) : [];
  const limpio = distancia.every((d) => d === -1) || !anterior.includes(-1);
  const recorrido = camino?.datos ?? [];
  return {
    capas: true,
    compania: 'cola',
    pila: [],
    cola: [...(cola?.datos ?? [])],
    arreglos: { distancia: [...distancia], anterior: [...anterior] },
    visto: limpio ? [] : llegados,
    fichas: limpio ? {} : fichasDe(distancia, (d) => d >= 0),
    arbol: limpio ? [] : llegados.filter((v) => anterior[v] >= 0).map((v) => [anterior[v], v]),
    ...(camino ? { salida: [...recorrido], activo: [...recorrido], via: recorrido.slice(1).map((v, i) => [recorrido[i], v]) } : {}),
  };
};
export const practicaBfs = (java) => practicaRecorrido(java, {
  titulo: 'Recorre el campus',
  intro: 'Elige desde dónde salir. Antes de cada <code>poll()</code>, predice qué edificio sale de la cola y cuáles entran.',
  casos: {
    'Desde Portería': { clase: 'BFS', metodo: 'recorrer', args: [0], ver: verBfs },
    'Desde Gimnasio': { clase: 'BFS', metodo: 'recorrer', args: [5], ver: (o, l) => ({ ...verBfs(o, l), capas: false }) },
    'Sendero 5–6 cerrado': { clase: 'BFS', metodo: 'recorrer', args: [0], aristas: sin(SENDEROS, [[5, 6]]), cerradas: [[5, 6]], ver: verBfs },
    'Camino a Coliseo': { clase: 'BFS', metodo: 'camino', args: [6], antes: ['recorrer', [0]], ver: verBfs },
  },
});

const verDfs = (o, { pila }) => {
  const { visitado, orden } = o.campos;
  return {
    arreglos: { visitado: [...visitado] },
    visto: donde(visitado, Boolean),
    fichas: Object.fromEntries(orden.datos.map((v, i) => [v, i + 1])),
    salida: [...orden.datos],
    ...(pila ? { compania: 'pila', cola: [...pila.datos], arbol: [], pila: [] } : {}),
  };
};
export const practicaDfs = (java) => practicaRecorrido(java, {
  titulo: 'Avanza y regresa',
  intro: 'La ficha es el turno en que se visitó cada edificio. Compara la versión recursiva con la que usa una pila: ¿por qué no visitan en el mismo orden?',
  casos: {
    'Recursivo': { clase: 'DFS', metodo: 'recorrer', args: [0], ver: verDfs },
    'Con pila': { clase: 'DFS', metodo: 'conPila', args: [0], ver: verDfs },
    'Desde Gimnasio': { clase: 'DFS', metodo: 'recorrer', args: [5], ver: verDfs },
  },
});

export const CERRADOS = [[2, 4], [3, 5], [4, 5]];
const verComponentes = (o) => {
  const { componente, cuantas } = o.campos;
  return { arreglos: { componente: [...componente] }, visto: donde(componente, (c) => c > 0), fichas: fichasDe(componente, (c) => c > 0), vars: { cuantas } };
};
const cerrar = (cerradas) => ({ clase: 'Componentes', metodo: 'contar', aristas: sin(SENDEROS, cerradas), cerradas, ver: verComponentes });
export const practicaComponentes = (java) => practicaRecorrido(java, {
  titulo: 'Cuenta las partes',
  intro: 'Elige qué senderos se cierran y predice cuántas componentes quedan. Después ejecuta y observa cuándo sube <code>cuantas</code>.',
  casos: {
    'Tres senderos cerrados': cerrar(CERRADOS),
    'Todo abierto': cerrar([]),
    'Cerrados 5–6 y 0–1': cerrar([[5, 6], [0, 1]]),
  },
});

export const SIN_CICLO = UNA_VIA.map(([a, b]) => (a === 5 && b === 3 ? [3, 5] : [a, b]));
export const SOBRAN = [[1, 3], [4, 5]];
const verCiclos = (o) => ({ arreglos: { visitado: [...o.campos.visitado] }, visto: donde(o.campos.visitado, Boolean), fichas: Object.fromEntries(donde(o.campos.visitado, Boolean).map((v) => [v, '✓'])) });
const verDirigidos = (o) => {
  const { estado } = o.campos;
  return { arreglos: { estado: [...estado] }, visto: donde(estado, (e) => e === 2), activo: donde(estado, (e) => e === 1), fichas: fichasDe(estado, (e) => e > 0) };
};
export const practicaCiclos = (java) => practicaRecorrido(java, {
  titulo: 'Persigue un ciclo',
  intro: 'Predice si hay un ciclo y con qué sendero se va a descubrir. En los dirigidos, la ficha es <code>estado</code>: 1 en curso y 2 terminado.',
  casos: {
    'No dirigido': { clase: 'Ciclos', metodo: 'hayCiclo', ver: verCiclos },
    'Sin los que cierran': { clase: 'Ciclos', metodo: 'hayCiclo', aristas: sin(SENDEROS, SOBRAN), cerradas: SOBRAN, ver: verCiclos },
    'Dirigido': { clase: 'CiclosDirigidos', metodo: 'hayCiclo', aristas: UNA_VIA, dirigido: true, ver: verDirigidos },
    'Dirigido, con 3 → 5': { clase: 'CiclosDirigidos', metodo: 'hayCiclo', aristas: SIN_CICLO, dirigido: true, ver: verDirigidos },
  },
});
