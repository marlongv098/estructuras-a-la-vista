import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lecciones } from '../src/lecciones/index.js';
import { practicas } from '../src/practicas/index.js';
import { buscarLineas, extraerMetodo, unirClases } from '../src/codigo.js';
import { PARTES } from '../src/escenas/dibujo.js';
import { FICHAS, PARADAS } from '../src/escenas/mapa.js';
import { ejercicios } from '../src/ejercicios/index.js';
import { armar, explicar, revisar, revisarPrediccion, salidas } from '../src/ejercicios/revisar.js';
import { probar } from '../src/practicas/memoria.js';
import { camposTabla, crearObjeto, juzgarTabla } from '../src/practicas/memoria-tabla.js';
import { enOrden } from '../src/escenas/cola.js';
import { crearMonticulo } from '../src/motor/mini-java.js';
import { recorrer } from '../src/escenas/lista.js';
import { conFactores, medir } from '../src/escenas/arbol.js';
import { GIROS } from '../src/lecciones/avl.js';
import { HISTORIA } from '../src/lecciones/metodos-avl.js';
import { crearNodoArbol, leerArbol, plantar } from '../src/practicas/memoria-arbol.js';
import { ORDENES } from '../src/lecciones/recorridos.js';
import { LUGAR, SENDEROS, tablaMatriz } from '../src/escenas/grafo.js';
import { proyectar } from '../src/motor/proyeccion.js';
import { enRuta } from '../src/motor/animacion.js';

function codigoDe(l) {
  const lineas = unirClases([l.java].flat().map((n) => readFileSync(new URL(`../java/src/main/java/estructuras/${n}.java`, import.meta.url), 'utf8')));
  return l.metodo ? extraerMetodo(lineas, l.metodo) : lineas;
}

function revisarCodigo(l, java, [codigo, pseudo], donde) {
  for (const f of codigo) assert.equal(buscarLineas(java, f).length, 1, `${l.id}, ${donde}: ${f}`);
  for (const n of pseudo) assert.ok(l.pseudocodigo[n - 1]?.trim(), `${l.id}, ${donde}: línea ${n}`);
}

function revisarTabla(estado, donde) {
  const ids = [...estado.tablas.flatMap((t) => t.casillas.flat()), estado.fuera, estado.salio && { clave: estado.salio }].filter(Boolean).map((x) => x.id ?? x.clave);
  assert.equal(new Set(ids).size, ids.length, `${donde}: bloque repetido`);
  for (const t of estado.tablas) {
    const n = t.casillas.length;
    for (const c of t.casillas) assert.ok(c.length <= (t.largo || 1), `${donde}: no cabe la cadena`);
    // En una tabla con cadenas, cada código está en la casilla de su residuo.
    if (t.largo) t.casillas.forEach((c, i) => c.filter(Boolean).forEach((x) => assert.equal(x.clave % n, i, `${donde}: ${x.clave}`)));
  }
  for (const [t, i] of [...(estado.mira ?? []), ...(estado.cuenta ? [estado.cuenta.en] : []), ...(estado.fuera ? [estado.fuera.en] : [])]) assert.ok(estado.tablas[t].casillas[i], donde);
  for (const id of [estado.activo, ...Object.values(estado.punteros ?? {})]) if (id !== undefined) assert.ok(ids.includes(id), `${donde}: ${id}`);
}

function revisarCola(estado, donde) {
  revisarTabla(estado, donde);
  const orden = enOrden(estado);
  const { casillas } = estado.tablas[0];
  assert.equal(orden.length, casillas.flat().length);
  // Los pedidos ocupan casillas seguidas desde el frente, dando la vuelta.
  orden.forEach((clave, i) => assert.equal(casillas[(estado.marcas.frente + i) % casillas.length][0]?.clave, clave, donde));
  assert.equal(estado.marcas.libre, orden.length === casillas.length ? undefined : (estado.marcas.frente + orden.length) % casillas.length, donde);
}

function revisarArbol(estado, donde) {
  const nodos = medir(estado.arbol);
  const contar = (x) => (x ? 1 + contar(x[1]) + contar(x[2]) : 0);
  assert.equal(Object.keys(nodos).length, contar(estado.arbol), `${donde}: dato repetido`);
  const nombrados = [estado.malas ?? [], estado.activo ?? [], estado.via ?? [], estado.baja ?? [], estado.nulos ?? [], Object.keys(estado.fichas ?? {}), Object.values(estado.punteros ?? {}), estado.salida ?? []].flat();
  for (const d of nombrados.filter((x) => x !== null)) assert.ok(nodos[d], `${donde}: no existe ${d}`);
  // Una rama solo se puede resaltar si el nodo tiene padre; un hueco, si falta un hijo.
  for (const d of [...(estado.via ?? []), ...(estado.baja ?? [])]) assert.ok(nodos[d].padre, `${donde}: ${d} no tiene padre`);
  for (const d of estado.nulos ?? []) assert.ok(nodos[d].izquierdo === null || nodos[d].derecho === null, `${donde}: ${d}`);
}

function revisarMonticulo(estado, donde) {
  const todos = estado.monticulos.flatMap((m) => m.datos);
  const dentro = estado.monticulos.flatMap((m) => m.datos.slice(0, m.n));
  assert.equal(new Set(todos).size, todos.length, `${donde}: dato repetido`);
  for (const m of estado.monticulos) assert.ok(m.n >= 0 && m.n <= m.datos.length, donde);
  for (const d of [estado.activo ?? [], estado.via ?? [], estado.malas, Object.values(estado.punteros ?? {})].flat()) assert.ok(dentro.includes(d), `${donde}: ${d} no está en el montículo`);
  for (const d of estado.via ?? []) assert.ok(estado.monticulos.every((m) => m.datos[0] !== d), `${donde}: ${d} no tiene padre`);
  for (const f of estado.entrada ?? []) assert.ok(f.usados >= 0 && f.usados <= f.datos.length, donde);
}

function revisarGrafo(estado, donde) {
  const tiene = (l, [a, b]) => l.some(([c, d]) => (a === c && b === d) || (a === d && b === c));
  const vertice = (v) => assert.ok(LUGAR[v], `${donde}: no existe ${v}`);
  const todas = [...estado.aristas, ...(estado.cerradas ?? [])];
  todas.forEach((x, i) => { x.forEach(vertice); assert.ok(!tiene(todas.slice(0, i), x), `${donde}: arista repetida ${x}`); });
  for (const x of [...(estado.via ?? []), ...(estado.arbol ?? [])]) assert.ok(tiene(estado.aristas, x), `${donde}: no hay arista ${x}`);
  for (const x of estado.descartadas ?? []) assert.ok(tiene(estado.aristas, x) && !tiene(estado.arbol ?? [], x), `${donde}: ${x} no se puede descartar`);
  for (const v of [estado.activo ?? [], estado.visto ?? [], estado.pila ?? [], estado.cola ?? [], estado.salida ?? [], Object.values(estado.punteros ?? {}), Object.keys(estado.fichas ?? {})].flat()) vertice(v);
  if (estado.pesos) assert.equal(estado.pesos.length, estado.aristas.length, donde);
  for (const l of Object.values(estado.tabla?.arreglos ?? {})) assert.equal(l.length, LUGAR.length, donde);
}

function revisarEstado(l, estado, donde) {
  if (l.escena === 'grafo') { revisarGrafo(estado, donde); return; }
  if (l.escena === 'monticulo') { revisarMonticulo(estado, donde); return; }
  if (l.escena === 'arbol') { revisarArbol(estado, donde); return; }
  if (l.escena === 'cola') { revisarCola(estado, donde); return; }
  if (l.escena === 'tabla') { revisarTabla(estado, donde); return; }
  if (l.escena === 'pila') {
    const todos = [...estado.elementos, estado.fuera].filter(Boolean);
    assert.ok(estado.elementos.length <= l.capacidad, donde);
    assert.equal(new Set(todos).size, todos.length, donde);
    for (const e of todos) assert.ok(PARTES[e], `${donde}: ${e}`);
    return;
  }
  const existe = (n) => assert.ok(estado.nodos[n], `${donde}: no existe ${n}`);
  const conocidos = { ...PARADAS, ...FICHAS };
  for (const n of Object.keys(estado.nodos)) assert.ok(conocidos[n] || estado.compania === 'horario' || Number(n) || n === 'guía', `${donde}: ${n} no tiene dibujo`);
  for (const f of estado.flechas) { existe(f.de); if (f.a !== null) existe(f.a); }
  const claves = estado.flechas.map((f) => `${f.de}.${f.tipo}`);
  assert.equal(new Set(claves).size, claves.length, `${donde}: referencia repetida`);
  assert.equal(claves.length, Object.keys(estado.nodos).length * (l.doble ? 2 : 1), `${donde}: falta una referencia`);
  for (const a of Object.values(estado.punteros)) if (typeof a === 'string') existe(a);
  if (estado.activo) existe(estado.activo);
}

for (const l of lecciones) {
  const java = codigoDe(l);
  test(`${l.id}: el código resaltado existe y los estados son coherentes`, () => {
    for (const p of l.pasos) {
      revisarCodigo(l, java, [p.codigo, p.pseudo], p.titulo);
      revisarEstado(l, p.estado, p.titulo);
    }
  });
  test(`${l.id}: las preguntas tienen respuesta válida`, () => {
    for (const q of l.preguntas) {
      assert.ok(q.opciones[q.correcta]);
      assert.equal(new Set(q.opciones).size, q.opciones.length);
    }
  });
  test(`${l.id}: la práctica funciona con muchas operaciones al azar`, () => {
    const p = practicas[l.id](java);
    let semilla = 7;
    const azar = (n) => { semilla = (semilla * 1103515245 + 12345) % 2147483648; return Math.floor(semilla / 65536) % n; };
    for (let i = 0; i < 500; i++) {
      if (p.terminada?.()) p.reiniciar();
      const op = p.operaciones[azar(p.operaciones.length)];
      const dato = op.conDato ? p.opciones[azar(p.opciones.length)] : undefined;
      if ((op.nuevo && p.contiene(dato)) || p.puede?.(op.id) === false) continue;
      const r = p.ejecutar(op.id, dato);
      revisarCodigo(l, java, r.codigo, r.texto);
      revisarEstado(l, r.estado, r.texto);
      if (p.datos) assert.deepEqual((l.escena === 'cola' ? enOrden : recorrer)(r.estado), p.datos());
    }
  });
}

test('simples y dobles: los pasos terminados dejan la ruta esperada', () => {
  const ruta = (id, i) => recorrer(lecciones.find((l) => l.id === id).pasos[i].estado);
  assert.deepEqual(ruta('simples', 1), ['Terminal', 'Parque', 'Museo']);
  assert.deepEqual(ruta('simples', 4), ['Portal', 'Terminal', 'Parque', 'Museo', 'Estadio']);
  assert.deepEqual(ruta('simples', 6), ['Portal', 'Terminal', 'Museo', 'Estadio']);
  assert.deepEqual(ruta('dobles', 5), ['Terminal', 'Museo', 'Estadio']);
  assert.deepEqual(ruta('circular', 3), ['Rojo', 'Azul', 'Verde', 'Ámbar', 'Lila']);
  assert.deepEqual(ruta('circular', 4), ['Azul', 'Verde', 'Ámbar', 'Lila', 'Rojo']);
  assert.deepEqual(ruta('circular', 6), ['Rojo', 'Verde', 'Ámbar', 'Lila']);
  assert.deepEqual(ruta('propiedades', 6), ['5', '10', '25', '40']);
  assert.deepEqual(ruta('propiedades', 7), ['5', '10', '20', '25', '35', '40']);
  assert.deepEqual(ruta('invertir', 3), ['Terminal']);
  assert.deepEqual(ruta('invertir', 7), ['Museo', 'Parque', 'Terminal']);
});

test('ejecutar invertir línea por línea deja la lista al revés', () => {
  const p = practicas.invertir();
  let r;
  while (!p.terminada()) r = p.ejecutar();
  assert.deepEqual(recorrer(r.estado), ['Museo', 'Parque', 'Terminal', 'Portal']);
});

test('la proyección sube en pantalla cuando sube z', () => {
  assert.deepEqual(proyectar(0, 0, 10), [0, -10]);
  assert.ok(Math.abs(proyectar(5, 5)[0]) < 1e-9);
});
test('una ruta empieza y termina en sus extremos', () => {
  const a = { x: 0, y: 0, z: 0, o: 0 };
  const b = { x: 10, y: 0, z: 0, o: 1 };
  assert.deepEqual(enRuta([a, b], 0), a);
  assert.deepEqual(enRuta([a, b], 1), b);
  assert.equal(enRuta([a, b], 0.5).x, 5);
});

/* Intérprete: debe dar lo mismo que el código Java probado con JUnit */
const metodo = (clase, nombre) => codigoDe({ java: clase, metodo: nombre });
test('el intérprete ejecuta los métodos de las listas', () => {
  const abcd = ['A', 'B', 'C', 'D'];
  for (const [forma, clase] of [['doble', 'ListaDoble'], ['circular', 'ListaCircular']]) {
    const mas = probar(metodo(clase, 'addLast'), { forma, lista: abcd, nuevo: 'E', args: { dato: 'E' } });
    assert.deepEqual(mas.ida, [...abcd, 'E'], clase);
    if (forma === 'doble') assert.deepEqual(mas.vuelta, ['E', 'D', 'C', 'B', 'A']);
  }
  for (const [forma, clase] of [['simple', 'ListaSimple'], ['circular', 'ListaCircular']]) {
    for (const dato of [...abcd, 'Z']) {
      const r = probar(metodo(clase, 'remove'), { forma, lista: abcd, args: { dato } });
      assert.deepEqual(r.ida, abcd.filter((x) => x !== dato), `${clase} ${dato}`);
      assert.equal(r.devuelve, dato !== 'Z');
    }
  }
  assert.deepEqual(probar(metodo('ListaSimple', 'invertir'), { lista: abcd }).ida, ['D', 'C', 'B', 'A']);
  assert.equal(probar(metodo('PropiedadesLista', 'medio'), { forma: 'suelta', lista: abcd }).devuelve, 'C');
  assert.equal(probar(metodo('PropiedadesLista', 'tieneCiclo'), { forma: 'suelta', lista: abcd }).devuelve, false);
  for (const vuelveA of abcd) assert.equal(probar(metodo('PropiedadesLista', 'tieneCiclo'), { forma: 'suelta', lista: abcd, vuelveA }).devuelve, true);
});
test('el intérprete reconoce los fallos típicos', () => {
  const fallo = (lineas) => probar(lineas, { lista: ['A', 'B'] }).fallo?.tipo;
  assert.equal(fallo(['Nodo<T> x = null;', 'x.siguiente = cabeza;']), 'nulo');
  assert.equal(fallo(['x = cabeza;']), 'compila');
  assert.equal(fallo(['while (cabeza != null) {', '    tamano++;', '}']), 'infinito');
});
test('unir, ejecutado hasta el final en la práctica, ordena los seis datos', () => {
  const p = practicas.propiedades(codigoDe({ java: 'PropiedadesLista' }));
  p.elegir('unir');
  let r;
  while (!p.terminada()) r = p.ejecutar();
  assert.deepEqual(recorrer(r.estado), ['5', '10', '20', '25', '35', '40']);
});

/* Ejercicios */
const combinar = (listas) => listas.reduce((r, l) => r.flatMap((a) => l.map((x) => [...a, x])), [[]]);
const permutar = (xs) => (xs.length < 2 ? [xs] : xs.flatMap((x, i) => permutar([...xs.slice(0, i), ...xs.slice(i + 1)]).map((r) => [x, ...r])));
for (const [id, lista] of Object.entries(ejercicios)) {
  assert.ok(lecciones.some((l) => l.id === id), id);
  for (const p of lista.filter((x) => x.items)) {
    test(`${id}: «${p.titulo}» acepta la predicción correcta y explica las demás`, () => {
      const buena = p.tipo === 'marcar' ? p.items.flatMap((x, i) => (x.va ? [i] : [])) : p.items.map((x) => x.correcta);
      assert.equal(revisarPrediccion(p, buena).bien, true);
      if (p.dibujo) ({ arbol: revisarArbol, monticulo: revisarMonticulo, grafo: revisarGrafo }[lecciones.find((l) => l.id === id).escena] ?? revisarTabla)(p.dibujo(buena, true), p.titulo);
      p.items.forEach((x, i) => {
        const mala = p.tipo === 'marcar' ? (buena.includes(i) ? buena.filter((k) => k !== i) : [...buena, i]) : buena.map((v, k) => (k === i ? (v + 1) % p.opciones.length : v));
        const v = revisarPrediccion(p, mala);
        assert.equal(v.bien, false);
        assert.match(v.aviso, /\.$/);
      });
    });
  }
  for (const p of lista.filter((x) => x.casos)) {
    test(`${id}: «${p.titulo}» acepta la solución y explica cada intento equivocado`, () => {
      const solucion = p.tipo === 'error' ? p.linea : p.solucion;
      assert.equal(revisar(p, solucion).bien, true);
      if (p.tipo === 'error') {
        const v = revisar(p, null);
        assert.equal(v.bien, false);
        assert.ok(explicar(v));
        return;
      }
      const intentos = p.tipo === 'completar' ? combinar(p.huecos.map((h) => h.map((_, i) => i))) : permutar(p.lineas.map((_, i) => i));
      const buenos = intentos.filter((r) => {
        const v = revisar(p, r);
        if (!v.bien) assert.match(explicar(v), /\.$/, armar(p, r).join('\n'));
        return v.bien;
      });
      if (p.tipo === 'completar') assert.deepEqual(buenos, [p.solucion]);
      else assert.ok(buenos.some((r) => String(r) === String(p.solucion)));
    });
  }
}
test('sale uno de cada tres', () => {
  assert.deepEqual(salidas(['Rojo', 'Azul', 'Verde', 'Ámbar', 'Lila'], 3), ['Verde', 'Rojo', 'Lila', 'Azul']);
});

/* Tablas hash: las clases de Java, ejecutadas por el intérprete, contra un Set */
for (const [clase, capacidad] of [['TablaEncadenada', 7], ['TablaSondeo', 31], ['TablaCreciente', 7]]) {
  test(`${clase}: se comporta como un conjunto con operaciones al azar`, () => {
    const t = crearObjeto(codigoDe({ java: clase }), clase, camposTabla(capacidad));
    const esperado = new Set();
    let semilla = 11;
    const azar = (n) => { semilla = (semilla * 1103515245 + 12345) % 2147483648; return Math.floor(semilla / 65536) % n; };
    for (let k = 0; k < 600; k++) {
      const c = azar(30);
      if (clase !== 'TablaCreciente' && azar(2)) assert.equal(t.llamar('quitar', [c]), esperado.delete(c));
      else { assert.equal(t.llamar('agregar', [c]), !esperado.has(c)); esperado.add(c); }
      assert.equal(t.llamar('size', []), esperado.size);
      const x = azar(30);
      assert.equal(t.llamar('contiene', [x]), esperado.has(x));
    }
  });
}
test('redimensionar: la lección muestra lo mismo que ejecuta el código', () => {
  const p = practicas.redimensionar(codigoDe({ java: 'TablaCreciente' }));
  const claves = (e) => e.tablas.map((t) => t.casillas.map((c) => c.map((x) => x?.clave ?? null)));
  const pasos = lecciones.find((l) => l.id === 'redimensionar').pasos.map((x) => claves(x.estado));
  assert.deepEqual(claves(p.estado()), pasos[0]);
  assert.deepEqual(claves(p.ejecutar('agregar', 53).estado), pasos[2]);
  assert.deepEqual(claves(p.ejecutar('mover').estado), pasos[4]);
  p.ejecutar('mover');
  assert.deepEqual(claves(p.ejecutar('mover').estado), pasos[5]);
  p.ejecutar('mover');
  assert.deepEqual(claves(p.ejecutar('mover').estado), pasos[6]);
  assert.deepEqual(claves(p.ejecutar('mover').estado), pasos[7]);
});
test('el intérprete reconoce los fallos con arreglos', () => {
  const fallo = (lineas) => juzgarTabla(lineas, [{ args: { c: 15 } }]).fallo?.tipo;
  assert.equal(fallo(['casillas[-1] = c;']), 'limites');
  assert.equal(fallo(['boolean x = casillas[0] == c;']), 'nulo');
});

/* Árboles: lo que dicen las lecciones contra lo que ejecuta el código */
const hastaElFin = (p, elegido) => {
  p.elegir(elegido);
  let r;
  while (!p.terminada()) r = p.ejecutar('linea');
  return r.estado;
};
test('recorridos: el código visita los nodos en el orden de la lección', () => {
  const p = practicas.recorridos(codigoDe({ java: 'RecorridosArbol' }));
  for (const [nombre, orden] of Object.entries(ORDENES)) {
    assert.deepEqual(hastaElFin(p, nombre).salida, orden, nombre);
    p.elegir(nombre);
    const visitas = [];
    while (!p.terminada()) visitas.push(p.ejecutar('nodo').estado.salida.length);
    assert.deepEqual([...new Set(visitas)], orden.map((_, i) => i + 1), nombre);
  }
});
test('ancestro y altura: las fichas de la lección son las que devuelve el código', () => {
  const paso = (id, i) => lecciones.find((l) => l.id === id).pasos[i].estado.fichas;
  const cruces = practicas.ancestro(codigoDe({ java: 'AncestroComun' }));
  assert.deepEqual(hastaElFin(cruces, 'Lobos y Zorros').fichas, paso('ancestro', 6));
  assert.equal(hastaElFin(cruces, 'Cuartos y Zorros').fichas.Final, 'Cuartos');
  assert.equal(hastaElFin(cruces, 'Pumas y Osos').fichas.Final, 'Final');
  const medidas = practicas.altura(codigoDe({ java: 'MedidasArbol' }));
  assert.deepEqual(hastaElFin(medidas, 'altura de la llave').fichas, paso('altura', 2));
  assert.deepEqual(hastaElFin(medidas, 'altura en fila').fichas, paso('altura', 7));
  assert.equal(hastaElFin(medidas, 'profundidad de Zorros').fichas.Final, 3);
  assert.equal(hastaElFin(medidas, 'profundidad de Osos').fichas.Final, 2);
});
test('árbol binario: contar y buscar dicen lo mismo que la lección', () => {
  const p = practicas.arboles(codigoDe({ java: 'ArbolBinario' }));
  assert.equal(p.ejecutar('agregar', 'Pumas').fallo, true);
  for (const d of ['Lobos', 'Cuartos', 'Pumas', 'Zorros', 'Osos', 'Linces']) assert.match(p.ejecutar('agregar', d).texto, /true/);
  assert.match(p.ejecutar('size').texto, /devuelve 9/);
  const pasos = lecciones.find((l) => l.id === 'arboles').pasos;
  assert.deepEqual(p.ejecutar('contiene', 'Osos').estado.fichas, pasos[7].estado.fichas);
});

/* ABB y AVL: las clases de Java, ejecutadas por el intérprete, contra un Set */
const deBusqueda = (clase, arbol = null) => {
  const java = codigoDe({ java: clase === 'ArbolAVL' ? ['ArbolAVL', 'RotacionesAVL'] : clase });
  return crearObjeto(java, clase, { raiz: plantar(arbol) }, { crear: crearNodoArbol, profundo: true });
};
const enInorden = (arbol) => Object.entries(medir(arbol)).sort(([, a], [, b]) => a.puesto - b.puesto).map(([d]) => Number(d));
for (const clase of ['ArbolBusqueda', 'ArbolAVL']) {
  test(`${clase}: conserva el orden${clase === 'ArbolAVL' ? ' y el equilibrio' : ''} con operaciones al azar`, () => {
    const a = deBusqueda(clase);
    const esperado = new Set();
    let semilla = 5;
    const azar = (n) => { semilla = (semilla * 1103515245 + 12345) % 2147483648; return Math.floor(semilla / 65536) % n; };
    for (let k = 0; k < 600; k++) {
      const d = azar(40);
      if (azar(2)) { a.llamar('agregar', [d]); esperado.add(d); } else { a.llamar('eliminar', [d]); esperado.delete(d); }
      const arbol = leerArbol(a.campos.raiz);
      assert.deepEqual(enInorden(arbol), [...esperado].sort((x, y) => x - y));
      if (clase === 'ArbolAVL') assert.deepEqual(conFactores(arbol).malas, []);
      const x = azar(40);
      assert.equal(a.llamar('buscar', [x]), esperado.has(x));
    }
  });
}
test('ABB: cada paso de la lección es lo que hace el código', () => {
  const pasos = lecciones.find((l) => l.id === 'abb').pasos.map((p) => p.estado.arbol);
  const a = deBusqueda('ArbolBusqueda', pasos[0]);
  for (const [op, dato, paso] of [['agregar', 45, 4], ['eliminar', 20, 5], ['eliminar', 30, 6], ['eliminar', 50, 7]]) {
    a.llamar(op, [dato]);
    assert.deepEqual(leerArbol(a.campos.raiz), pasos[paso - 1], `${op}(${dato})`);
  }
  const fila = deBusqueda('ArbolBusqueda');
  for (const d of [20, 30, 40, 50]) fila.llamar('agregar', [d]);
  assert.deepEqual(leerArbol(fila.campos.raiz), pasos[8]);
});
test('AVL: las rotaciones y los métodos dejan los árboles de la lección', () => {
  const r = crearObjeto(codigoDe({ java: 'RotacionesAVL' }), 'RotacionesAVL', {}, { crear: crearNodoArbol });
  for (const [antes, despues] of GIROS) assert.deepEqual(leerArbol(r.llamar('equilibrar', [plantar(antes)])), despues);
  const a = deBusqueda('ArbolAVL', HISTORIA.INICIO);
  for (const [op, dato, queda] of [['agregar', 30, 'CON_30'], ['agregar', 40, 'LISTO'], ['eliminar', 70, 'FINAL']]) {
    a.llamar(op, [dato]);
    assert.deepEqual(leerArbol(a.campos.raiz), HISTORIA[queda], `${op}(${dato})`);
  }
});
test('AVL: la práctica se detiene antes de cada rotación', () => {
  const p = practicas.metodosavl(codigoDe({ java: ['ArbolAVL', 'RotacionesAVL'] }));
  p.ejecutar('agregar', 30);
  assert.match(p.ejecutar('agregar', 40).texto, /falta rotarIzquierda\(30\)/);
  assert.equal(p.puede('buscar'), false);
  const pasos = lecciones.find((l) => l.id === 'metodosavl').pasos;
  assert.deepEqual(p.estado().fichas, pasos[2].estado.fichas);
  assert.match(p.ejecutar('rotar').texto, /falta rotarDerecha\(50\)/);
  assert.deepEqual(p.estado().arbol, pasos[3].estado.arbol);
  assert.deepEqual(p.ejecutar('rotar').estado.arbol, pasos[4].estado.arbol);
  assert.equal(p.puede('buscar'), true);
});
test('AVL: respuestas de las preguntas', () => {
  const a = deBusqueda('ArbolAVL');
  for (const d of [10, 20, 30, 40, 50, 60, 70]) a.llamar('agregar', [d]);
  assert.equal(a.campos.raiz.dato, 40);
  const p = practicas.avl(codigoDe({ java: 'RotacionesAVL' }));
  p.cambiarModo('En zigzag');
  p.reiniciar();
  assert.match(p.ejecutar('rotarDerecha', 60).texto, /en rojo/);
  p.reiniciar();
  p.ejecutar('rotarIzquierda', 30);
  assert.match(p.ejecutar('rotarDerecha', 60).texto, /equilibrado/);
  assert.equal(p.ejecutar('rotarDerecha', 20).fallo, true);
});

/* Montículos: lo que dicen las lecciones contra lo que ejecuta el código */
const casillas = (e) => e.monticulos.map((m) => [m.datos, m.n]);
/** Todos los estados por los que pasa una práctica. */
function pasar(p, elegido) {
  p.elegir(elegido);
  const r = [casillas(p.estado())];
  while (!p.terminada()) r.push(casillas(p.ejecutar('linea').estado));
  return r;
}
const contiene = (vistos, estado, donde) => assert.ok(vistos.some((v) => JSON.stringify(v) === JSON.stringify(casillas(estado))), donde);
const pasosDe = (id) => lecciones.find((l) => l.id === id).pasos;
const javaDe = (id) => codigoDe(lecciones.find((l) => l.id === id));

test('montículos: el código pasa por los árboles de cada lección', () => {
  const vistos = pasar(practicas.monticulo(javaDe('monticulo')), 'Como llegan');
  for (const p of pasosDe('monticulo')) contiene(vistos, p.estado, p.titulo);
  assert.deepEqual(vistos.at(-1), casillas(pasosDe('monticulo')[7].estado));
  const orden = pasar(practicas.heapsort(javaDe('heapsort')), 'Como llegan');
  for (const p of pasosDe('heapsort')) contiene(orden, p.estado, p.titulo);
  assert.deepEqual(orden.at(-1), [[[20, 30, 40, 50, 60, 70, 80], 0]]);
  const problemas = practicas.problemas(javaDe('problemas'));
  const todos = ['Los 3 mayores', 'Unir listas', 'Mediana'].flatMap((n) => pasar(problemas, n));
  for (const p of pasosDe('problemas')) contiene(todos, p.estado, p.titulo);
});
test('mediana: leerla después de cada dato da lo que dice la lección', () => {
  const o = crearObjeto(javaDe('problemas'), 'Mediana', { menores: crearMonticulo(true), mayores: crearMonticulo() });
  const leidas = [50, 20, 70, 40, 60, 80].map((x) => { o.llamar('agregar', [x]); return o.llamar('mediana', []); });
  assert.deepEqual(leidas, [50, 35, 50, 45, 50, 55]);
  assert.equal(pasosDe('problemas')[5].estado.vars['mediana()'], leidas[3]);
  assert.equal(pasosDe('problemas')[6].estado.vars['mediana()'], leidas[4]);
});
test('cola de prioridad: agregar 90 y sacar siguen los pasos de la lección', () => {
  const c = crearObjeto(javaDe('prioridad'), 'ColaPrioridad', { datos: [...pasosDe('prioridad')[0].estado.monticulos[0].datos, null], tamano: 7 }, { profundo: true });
  const vistos = [];
  const correr = (metodo, args) => {
    const pasos = c.entrar(metodo, args);
    for (let r = pasos.next(); !r.done; r = pasos.next()) vistos.push([[c.campos.datos.slice(0, c.campos.tamano), c.campos.tamano]]);
  };
  correr('agregar', [90]);
  correr('sacar', []);
  correr('sacar', []);
  for (const p of pasosDe('prioridad').slice(0, 8)) contiene(vistos, p.estado, p.titulo);
});
test('cola de prioridad: se comporta como una lista ordenada con operaciones al azar', () => {
  const c = crearObjeto(javaDe('prioridad'), 'ColaPrioridad', { datos: Array(8).fill(null), tamano: 0 });
  const esperado = [];
  let semilla = 3;
  const azar = (n) => { semilla = (semilla * 1103515245 + 12345) % 2147483648; return Math.floor(semilla / 65536) % n; };
  for (let k = 0; k < 600; k++) {
    if (!esperado.length || azar(5) < 3) { const d = azar(100); c.llamar('agregar', [d]); esperado.push(d); esperado.sort((a, b) => b - a); } else assert.equal(c.llamar('sacar', []), esperado.shift());
    if (esperado.length) assert.equal(c.llamar('verPrimero', []), esperado[0]);
  }
});

/* Grafos: cada paso de la lección es un momento por el que pasa el código */
const foto = (e) => JSON.stringify([e.fichas, e.tabla?.arreglos, [...(e.arbol ?? [])].map((x) => [...x].sort().join()).sort(), e.compania === 'llamadas' ? e.pila : e.cola ?? null]);
function fotos(p, elegido) {
  p.elegir(elegido);
  const r = [];
  let ultimo;
  while (!p.terminada()) { ultimo = p.ejecutar('linea'); r.push(foto(ultimo.estado)); }
  return { r, ultimo };
}
const paso = (id, i, vistas) => assert.ok(vistas.r.includes(foto(pasosDe(id)[i].estado)), `${id}, paso ${i + 1}: ${foto(pasosDe(id)[i].estado)}`);
test('BFS: los pasos de la lección son los del código', () => {
  const p = practicas.bfs(javaDe('bfs'));
  const todo = fotos(p, 'Desde Portería');
  for (const i of [0, 1, 2, 3, 4, 5, 8]) paso('bfs', i, todo);
  paso('bfs', 7, fotos(p, 'Sendero 5–6 cerrado'));
  const camino = fotos(p, 'Camino a Coliseo');
  assert.equal(camino.ultimo.texto, 'Terminó: devuelve [0, 1, 3, 5, 6]');
  assert.deepEqual(pasosDe('bfs')[6].estado.salida, [0, 1, 3, 5, 6]);
});
test('DFS: los pasos de la lección son los del código', () => {
  const p = practicas.dfs(javaDe('dfs'));
  const todo = fotos(p, 'Recursivo');
  for (const i of [0, 1, 2, 3, 4]) paso('dfs', i, todo);
  const pila = fotos(p, 'Con pila');
  for (const i of [6, 7]) paso('dfs', i, pila);
});
test('componentes: los pasos de la lección son los del código', () => {
  const p = practicas.componentes(javaDe('componentes'));
  const { r, ultimo } = fotos(p, 'Tres senderos cerrados');
  for (const i of [1, 2, 4, 5]) paso('componentes', i, { r });
  assert.equal(ultimo.estado.vars.cuantas, 3);
  assert.equal(fotos(p, 'Todo abierto').ultimo.estado.vars.cuantas, 1);
  assert.equal(fotos(p, 'Cerrados 5–6 y 0–1').ultimo.estado.vars.cuantas, 2);
});
test('ciclos: los pasos de la lección y las respuestas son los del código', () => {
  const p = practicas.ciclos(javaDe('ciclos'));
  const respuestas = { 'No dirigido': [true, [1, 2, 3]], 'Sin los que cierran': [false, []], Dirigido: [true, [5, 6]], 'Dirigido, con 3 → 5': [false, [7]] };
  for (const [nombre, [hay, pasos]] of Object.entries(respuestas)) {
    const vistas = fotos(p, nombre);
    assert.equal(vistas.ultimo.texto, `Terminó: devuelve ${hay}`, nombre);
    for (const i of pasos) paso('ciclos', i, vistas);
  }
});
test('grafos: matriz y listas responden igual con las mismas aristas', () => {
  const p = practicas.grafos(javaDe('grafos'));
  const respuestas = (modo) => {
    p.cambiarModo(modo);
    p.reiniciar();
    for (const d of p.opciones) if (!p.contiene(d)) p.ejecutar('agregarArista', d);
    return p.opciones.flatMap((d) => ['hayArista', 'alReves', 'vecinos'].map((op) => p.ejecutar(op, d).texto.split(' · ')[0].replace(/\[(.*)\]/, (_, l) => l.split(', ').sort().join())));
  };
  assert.deepEqual(respuestas('Matriz'), respuestas('Listas'));
  assert.deepEqual(respuestas('Matriz dirigida'), respuestas('Listas dirigidas'));
  p.cambiarModo('Matriz');
  p.reiniciar();
  for (const d of ['2, 4', '3, 5', '4, 5', '5, 6']) p.ejecutar('agregarArista', d);
  assert.deepEqual(p.estado().tabla, tablaMatriz(SENDEROS));
});

/* Grafos con pesos */
const conPesos = (e) => JSON.stringify([e.fichas ?? {}, e.tabla.arreglos, e.tabla.filas?.map((f) => f.celdas.map((c) => c.t)), [...(e.arbol ?? [])].map((x) => [...x].sort().join()).sort(), e.candidatos, [...(e.descartadas ?? [])].sort(), e.vars?.total]);
function verPesos(id, elegido, pasos) {
  const p = practicas[id](javaDe(id));
  p.elegir(elegido);
  const vistas = new Set();
  let ultimo;
  while (!p.terminada()) { ultimo = p.ejecutar('linea'); vistas.add(conPesos(ultimo.estado)); }
  for (const i of pasos) assert.ok(vistas.has(conPesos(pasosDe(id)[i].estado)), `${id}, paso ${i + 1}: ${conPesos(pasosDe(id)[i].estado)}`);
  return ultimo;
}
test('Dijkstra: los pasos de la lección son los del código', () => {
  verPesos('dijkstra', 'Desde Portería', [1, 2, 3, 4, 5, 6, 8]);
  assert.equal(verPesos('dijkstra', 'Camino a Laboratorio', []).texto, 'Terminó: devuelve [0, 2, 3, 5, 4]');
});
test('Prim y Kruskal: los pasos son los del código y el total no depende del origen', () => {
  assert.equal(verPesos('prim', 'Desde Portería', [1, 2, 3, 4, 5, 6, 7, 8]).estado.vars.total, 21);
  for (const o of ['Desde Auditorio', 'Desde Coliseo']) assert.equal(verPesos('prim', o, []).estado.vars.total, 21);
  assert.equal(verPesos('kruskal', 'Los minutos del plano', [1, 2, 3, 4, 5, 6, 7, 8]).estado.vars.total, 21);
});
test('Floyd-Warshall: los pasos de la lección son los del código', () => {
  verPesos('floyd', 'Campus', [1, 2, 3, 4, 5, 6, 8]);
  assert.equal(verPesos('floyd', 'Camino de 1 a 4', [7]).texto, 'Terminó: devuelve [1, 3, 5, 4]');
});
