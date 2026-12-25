/**
 * Comprueba coq/Logica.v con Coq y guarda, para cada demostración, los supuestos
 * y la meta que quedan después de cada línea. La página muestra esos estados.
 * Necesita coqc y coqtop en el computador; el resultado se guarda en el repositorio.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { leerCoq } from '../src/anexo/coq.js';

const archivo = resolve('coq/Logica.v');
const fuente = readFileSync(archivo, 'utf8');
const cwd = mkdtempSync(join(tmpdir(), 'coq-'));
execFileSync('coqc', ['-o', join(cwd, 'Logica.vo'), archivo], { cwd, stdio: 'inherit' });

const { teoremas } = leerCoq(fuente);
const marca = (n, i, lado) => `Check (fun ${lado}_${n}_${i} : nat => ${lado}_${n}_${i}).`;
let entrada = fuente.slice(0, fuente.indexOf('(* Teoría *)'));
teoremas.forEach((t, n) => {
  entrada += `${t.enunciado.join('\n')}\n`;
  t.pasos.forEach((linea, i) => { entrada += `${linea}\n${marca(n, i, 'ini')}\nShow.\n${marca(n, i, 'fin')}\n`; });
  entrada += 'Qed.\n';
});
const salida = execFileSync('coqtop', ['-quiet'], { cwd, input: entrada, stdio: ['pipe', 'pipe', 'ignore'] }).toString();

function estado(texto) {
  if (texto.includes('No more goals')) return { faltan: 0 };
  const faltan = Number(texto.match(/(\d+) goals?/)[1]);
  if (texto.includes('This subproof is complete')) return { faltan, parte: true };
  const [arriba, abajo] = texto.split(/={10,}/);
  return {
    faltan,
    supuestos: arriba.split('\n').slice(1).map((l) => l.trim()).filter(Boolean),
    meta: abajo.split(/\n\s*goal 2 is:/)[0].trim().replace(/\s+/g, ' '),
  };
}
const guardado = Object.fromEntries(teoremas.map((t, n) => [t.nombre, t.pasos.map((_, i) => {
  const m = salida.match(new RegExp(`fun ini_${n}_${i} : nat => \\w+[\\s\\S]*?: nat -> nat\\s([\\s\\S]*?)fun fin_${n}_${i} `));
  if (!m) throw new Error(`Sin estado: ${t.nombre}, paso ${i + 1}`);
  return estado(m[1]);
})]));
writeFileSync('src/anexo/coqEstados.json', `${JSON.stringify(guardado, null, 1)}\n`);
console.log(`${teoremas.length} demostraciones comprobadas`);
