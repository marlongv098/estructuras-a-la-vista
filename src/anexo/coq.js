/** Lee coq/Logica.v: separa definiciones y teoremas para mostrarlos en el anexo. */
export function leerCoq(fuente) {
  const trozos = fuente.replace(/\(\*[\s\S]*?\*\)\n?/g, '').split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
  const previos = trozos.flatMap((x) => (/^Require/.test(x) ? x.split('\n') : [x])).filter((x) => !x.startsWith('Theorem'));
  const teoremas = trozos.filter((x) => x.startsWith('Theorem')).map((x) => {
    const lineas = x.split('\n');
    const inicio = lineas.indexOf('Proof.');
    return { nombre: x.match(/^Theorem (\w+)/)[1], enunciado: lineas.slice(0, inicio + 1), pasos: lineas.slice(inicio + 1, -1), texto: x };
  });
  const definiciones = previos.flatMap((x) => (x.startsWith('Definition') ? x.split(/\n(?=Definition)/) : [x]))
    .map((texto) => ({ nombre: texto.match(/^(?:Definition|Fixpoint) (\w+)/)?.[1], texto }));
  return { definiciones, teoremas };
}

const IMPORTES = { 'Require Import Arith.': /\^/, 'Require Import Lia.': /\blia\b/, 'Require Import Classical.': /\bclassic\b/ };
const usa = (texto, nombre) => new RegExp(`\\b${nombre}\\b`).test(texto);

/** Lo que hay que escribir antes de estos teoremas para que Coq los acepte. */
export function previoDe({ definiciones, teoremas }, nombres) {
  const propios = teoremas.filter((t) => nombres.includes(t.nombre));
  let texto = propios.map((t) => t.texto).join('\n');
  const lemas = teoremas.filter((t) => !nombres.includes(t.nombre) && usa(texto, t.nombre));
  texto += lemas.map((t) => t.texto).join('\n');
  return [
    definiciones.filter((d) => !d.nombre && IMPORTES[d.texto].test(texto)).map((d) => d.texto).join('\n'),
    ...definiciones.filter((d) => d.nombre && usa(texto, d.nombre)).map((d) => d.texto),
    ...lemas.map((t) => t.texto),
  ].filter(Boolean).join('\n\n');
}

/** Enunciado con la demostración por escribir. */
export const porResolver = (t) => [...t.enunciado, '  (* Escribe aquí tus pasos *)', 'Admitted.'];
