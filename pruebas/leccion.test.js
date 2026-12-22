import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lecciones } from '../src/lecciones/index.js';
import { limpiarJava } from '../src/codigo.js';
import { PARTES } from '../src/escenas/dibujo.js';
import { proyectar } from '../src/motor/proyeccion.js';
import { enRuta } from '../src/motor/animacion.js';

const java = limpiarJava(readFileSync(new URL('../java/src/main/java/estructuras/PilaArreglo.java', import.meta.url), 'utf8')).split('\n');

for (const l of lecciones) {
  test(`${l.id}: cada línea resaltada existe una sola vez en el código`, () => {
    for (const p of l.pasos) {
      for (const f of p.codigo) assert.equal(java.filter((x) => x.includes(f)).length, 1, `${p.titulo}: ${f}`);
      for (const n of p.pseudo) assert.ok(l.pseudocodigo[n - 1], `${p.titulo}: línea ${n}`);
    }
  });
  test(`${l.id}: los estados caben en la pila y no repiten nombres`, () => {
    for (const { titulo, estado } of l.pasos) {
      const todos = [...estado.elementos, estado.fuera].filter(Boolean);
      assert.ok(estado.elementos.length <= l.capacidad, titulo);
      assert.equal(new Set(todos).size, todos.length, titulo);
      for (const e of todos) assert.ok(PARTES[e], `${titulo}: ${e}`);
      if (estado.activo) assert.ok(todos.includes(estado.activo), titulo);
    }
  });
  test(`${l.id}: las preguntas tienen respuesta válida`, () => {
    for (const q of l.preguntas) {
      assert.ok(q.opciones[q.correcta]);
      assert.equal(new Set(q.opciones).size, q.opciones.length);
    }
  });
}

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
