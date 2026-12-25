import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { anexo } from '../src/anexo/index.js';
import { aHtml } from '../src/anexo/formato.js';
import { leerCoq, porResolver, previoDe } from '../src/anexo/coq.js';
import { FRUTAS, hashCode, ordenHashSet } from '../src/anexo/hash.js';
import { extraerMetodo, limpiarJava } from '../src/codigo.js';
import { lecciones } from '../src/lecciones/index.js';

const metodo = ([clase, nombre]) => extraerMetodo(limpiarJava(readFileSync(new URL(`../java/src/main/java/anexo/${clase}.java`, import.meta.url), 'utf8')).split('\n'), nombre);
const coq = leerCoq(readFileSync(new URL('../coq/Logica.v', import.meta.url), 'utf8'));
const estados = JSON.parse(readFileSync(new URL('../src/anexo/coqEstados.json', import.meta.url), 'utf8'));
const direcciones = new Set([
  ...lecciones.map((l) => `#${l.id}-1`),
  ...anexo.flatMap((s) => [`#${s.id}`, ...s.temas.map((x) => `#${s.id}-${x.id}`)]),
]);

/** Convierte cada texto, revisa sus enlaces y que exista el código citado. */
function revisarBloque(b, donde) {
  if (b.java) { assert.ok(metodo(b.java).length > 2, donde); return; }
  if (b.coq) { assert.ok(coq.teoremas.some((x) => x.nombre === b.coq), b.coq); return; }
  if (b.coqDefinicion) { for (const n of b.coqDefinicion) assert.ok(coq.definiciones.some((x) => x.nombre === n), n); return; }
  if (b.codigo || b.figura) return;
  const textos = typeof b === 'string' ? [b] : b.def ? [b.def, b.texto] : b.lista ?? b.tabla.flat();
  if (b.tabla) for (const f of b.tabla) assert.equal(f.length, b.tabla[0].length, `${donde}: fila incompleta`);
  for (const x of textos) {
    const html = aHtml(x);
    const fuera = html.replace(/<code>.*?<\/code>/gs, '').replace(/<span class="katex.*?<\/math>.*$/s, '');
    assert.ok(!/\$|~|\*\*|\\[a-z]/.test(fuera), `${donde}: marca sin cerrar en «${x}»`);
    for (const [, d] of html.matchAll(/href="(#[^"]+)"/g)) assert.ok(direcciones.has(d), `${donde}: enlace ${d}`);
  }
}

for (const s of anexo) {
  test(`anexo ${s.numero}: teoría, fórmulas, enlaces y código`, () => {
    revisarBloque(s.intro, s.id);
    for (const [, id, por] of s.usa) { assert.ok(direcciones.has(`#${id}-1`), id); revisarBloque(por, s.id); }
    assert.equal(new Set(s.temas.map((x) => x.id)).size, s.temas.length);
    for (const x of s.temas) for (const b of x.bloques) revisarBloque(b, `${s.id}-${x.id}`);
  });
  test(`anexo ${s.numero}: cada ejercicio tiene solución`, () => {
    for (const g of s.ejercicios) for (const x of g.lista) {
      revisarBloque(x.e, x.e);
      if (x.pista) revisarBloque(x.pista, x.e);
      for (const n of x.coq ?? []) assert.ok(x.s.some((b) => b.coq === n), `sin solución en Coq: ${n}`);
      if (x.java) assert.ok(metodo(x.java).length > 2);
      assert.ok(x.s?.length, `sin solución: ${x.e}`);
      for (const b of x.s) revisarBloque(b, x.e);
    }
  });
}

test('el anexo no repite direcciones de las lecciones', () => {
  for (const s of anexo) assert.ok(!lecciones.some((l) => l.id === s.id), s.id);
});

test('la figura de Set recorre como un HashSet de Java', () => {
  assert.equal(hashCode('Pera'), 2483972);
  // Lo que imprime Java 21 con estas ocho frutas.
  assert.deepEqual(ordenHashSet(FRUTAS), ['Pera', 'Uva', 'Kiwi', 'Mora', 'Mango', 'Fresa', 'Coco', 'Lulo']);
});

test('cada línea de Coq tiene guardada su respuesta', () => {
  // Si falla, cambió coq/Logica.v: hay que correr «npm run coq».
  assert.deepEqual(Object.keys(estados), coq.teoremas.map((x) => x.nombre));
  for (const x of coq.teoremas) {
    assert.equal(estados[x.nombre].length, x.pasos.length, x.nombre);
    assert.equal(estados[x.nombre].at(-1).faltan, 0, x.nombre);
  }
});

test('un ejercicio de Coq se copia con lo que necesita', () => {
  const previo = previoDe(coq, ['tres_n_mas_2']);
  assert.match(previo, /^Require Import Lia\.\n\nDefinition par[\s\S]*Definition impar[\s\S]*Theorem par_o_impar/);
  assert.equal(previoDe(coq, ['modus_ponens']), '');
  assert.equal(porResolver(coq.teoremas.find((x) => x.nombre === 'modus_ponens')).at(-1), 'Admitted.');
});
