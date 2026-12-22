import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lecciones } from '../src/lecciones/index.js';
import { practicas } from '../src/practicas/index.js';
import { buscarLineas, extraerMetodo, limpiarJava } from '../src/codigo.js';
import { PARTES } from '../src/escenas/dibujo.js';
import { FICHAS, PARADAS } from '../src/escenas/mapa.js';
import { ejercicios } from '../src/ejercicios/capitulo-1.js';
import { armar, explicar, revisar, salidas } from '../src/ejercicios/revisar.js';
import { probar } from '../src/practicas/memoria.js';
import { recorrer } from '../src/escenas/lista.js';
import { proyectar } from '../src/motor/proyeccion.js';
import { enRuta } from '../src/motor/animacion.js';

function codigoDe(l) {
  const ruta = new URL(`../java/src/main/java/estructuras/${l.java}.java`, import.meta.url);
  const lineas = limpiarJava(readFileSync(ruta, 'utf8')).split('\n');
  return l.metodo ? extraerMetodo(lineas, l.metodo) : lineas;
}

function revisarCodigo(l, java, [codigo, pseudo], donde) {
  for (const f of codigo) assert.equal(buscarLineas(java, f).length, 1, `${l.id}, ${donde}: ${f}`);
  for (const n of pseudo) assert.ok(l.pseudocodigo[n - 1]?.trim(), `${l.id}, ${donde}: línea ${n}`);
}

function revisarEstado(l, estado, donde) {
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
      if (op.nuevo && p.contiene(dato)) continue;
      const r = p.ejecutar(op.id, dato);
      revisarCodigo(l, java, r.codigo, r.texto);
      revisarEstado(l, r.estado, r.texto);
      if (p.datos) assert.deepEqual(recorrer(r.estado), p.datos());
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
  for (const p of lista.filter((x) => x.tipo !== 'salida')) {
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
