import './estilo.css';
import fuenteJava from '../java/src/main/java/estructuras/PilaArreglo.java?raw';
import { lecciones } from './lecciones/index.js';
import { crearEscenaPila } from './escenas/pila.js';
import { pintarDibujo, PARTES } from './escenas/dibujo.js';
import { limpiarJava, pintarCodigo } from './codigo.js';

const $ = (id) => document.getElementById(id);
const leccion = lecciones[0];
const java = limpiarJava(fuenteJava).split('\n');
const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');

const escena = crearEscenaPila($('diagrama'), { capacidad: leccion.capacidad });
const ui = { modo: 'leccion', paso: 0, codigo: 'java', marcas: { codigo: [], pseudo: [] } };
let pila = [];
let fuera = null;
const llamadas = [];

function dibujar(estado, animar = true) {
  escena.mostrar(estado, { animar: animar && !sinMovimiento.matches });
  pintarDibujo($('dibujo'), estado.elementos);
  const partes = [estado.elementos.length ? `Pila, del fondo al tope: ${estado.elementos.join(', ')}` : 'Pila vacía'];
  if (estado.fuera) partes.push(`acaba de salir ${estado.fuera}`);
  if (estado.aviso) partes.push(estado.aviso);
  $('diagrama').setAttribute('aria-label', `${partes.join('. ')}.`);
}

function mostrarCodigo(marcas = ui.marcas) {
  ui.marcas = marcas;
  const esJava = ui.codigo === 'java';
  $('lineas').innerHTML = esJava
    ? pintarCodigo(java, (l) => marcas.codigo.some((f) => l.includes(f)))
    : pintarCodigo(leccion.pseudocodigo, (_, i) => marcas.pseudo.includes(i + 1));
  const clave = esJava
    ? java.filter((l) => marcas.codigo.some((f) => l.includes(f)))
    : marcas.pseudo.map((n) => leccion.pseudocodigo[n - 1]);
  const sangria = Math.min(...clave.map((l) => l.search(/\S/)));
  $('clave').hidden = !clave.length;
  $('clave').innerHTML = pintarCodigo(clave.map((l) => l.slice(sangria)), () => false);
  for (const b of document.querySelectorAll('[data-codigo]')) b.setAttribute('aria-pressed', b.dataset.codigo === ui.codigo);
}

/* Lección */
function mostrarPaso(animar) {
  const paso = leccion.pasos[ui.paso];
  const ultimo = ui.paso === leccion.pasos.length - 1;
  $('cuenta').textContent = `Paso ${ui.paso + 1} de ${leccion.pasos.length}`;
  $('paso-titulo').textContent = paso.titulo;
  $('paso-texto').innerHTML = paso.texto.map((t) => `<p>${t}</p>`).join('');
  $('anterior').disabled = ui.paso === 0;
  $('siguiente').textContent = ultimo ? 'Ir a la práctica' : 'Siguiente';
  [...$('pasos').querySelectorAll('button')].forEach((b, i) => {
    b.classList.toggle('visto', i <= ui.paso);
    if (i === ui.paso) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
  });
  mostrarCodigo(paso);
  dibujar(paso.estado, animar);
}

/* Práctica libre */
const LINEAS = {
  push: [['elementos[tamano] = elemento;', 'tamano++;'], [1, 3, 4]],
  llena: [['if (tamano == elementos.length) {', 'throw new IllegalStateException("Pila llena");'], [1, 2]],
  pop: [['T tope = peek();', 'tamano--;', 'elementos[tamano] = null;', 'return tope;'], [6, 7, 8, 9, 10]],
  peek: [['return elementos[tamano - 1];'], [12, 14]],
  vacia: [['if (isEmpty()) {', 'throw new NoSuchElementException("Pila vacía");'], [12, 13]],
};
function mostrarPractica({ activo, aviso, lineas = [[], []] } = {}) {
  $('fichas').innerHTML = Object.keys(PARTES)
    .map((p) => `<button data-parte="${p}"${pila.includes(p) ? ' disabled' : ''}>push("${p}")</button>`).join('');
  $('registro').innerHTML = llamadas.length
    ? llamadas.map((l) => `<li${l.fallo ? ' class="fallo"' : ''}>${l.texto}</li>`).join('')
    : '<li>Aún no has llamado ningún método.</li>';
  mostrarCodigo({ codigo: lineas[0], pseudo: lineas[1] });
  dibujar({ elementos: [...pila], fuera, activo, aviso });
}
function operar(nombre, parte) {
  const anotar = (texto, fallo = false) => llamadas.unshift({ texto, fallo });
  if (nombre === 'push') {
    if (pila.length === leccion.capacidad) {
      anotar(`push("${parte}") lanza IllegalStateException`, true);
      return mostrarPractica({ aviso: 'La pila está llena', lineas: LINEAS.llena });
    }
    if (fuera === parte) fuera = null;
    pila.push(parte);
    anotar(`push("${parte}")`);
    return mostrarPractica({ activo: parte, lineas: LINEAS.push });
  }
  if (!pila.length) {
    anotar(`${nombre}() lanza NoSuchElementException`, true);
    return mostrarPractica({ aviso: 'La pila está vacía', lineas: LINEAS.vacia });
  }
  const tope = pila.at(-1);
  anotar(`${nombre}() devuelve "${tope}"`);
  if (nombre === 'pop') { pila.pop(); fuera = tope; return mostrarPractica({ lineas: LINEAS.pop }); }
  return mostrarPractica({ activo: tope, aviso: `peek() devuelve "${tope}"`, lineas: LINEAS.peek });
}

/* Preguntas */
function crearPreguntas() {
  $('preguntas').innerHTML = '<h2>Comprueba lo que entendiste</h2>' + leccion.preguntas.map((q, i) => `
    <fieldset class="pregunta" data-q="${i}"><legend>${q.texto}</legend>
    ${q.opciones.map((o, j) => `<button data-o="${j}">${o}</button>`).join('')}
    <p role="status"></p></fieldset>`).join('');
}
function responder(boton) {
  const grupo = boton.closest('.pregunta');
  const q = leccion.preguntas[grupo.dataset.q];
  const acierto = Number(boton.dataset.o) === q.correcta;
  boton.classList.add(acierto ? 'bien' : 'mal');
  boton.disabled = true;
  if (acierto) for (const b of grupo.querySelectorAll('button')) b.disabled = true;
  grupo.querySelector('p').textContent = acierto ? `Correcto. ${q.porque}` : 'No es esa. Sigue los elementos uno por uno e intenta de nuevo.';
}

/* Navegación: #pilas-3, #pilas-practica, #pilas-preguntas */
const irA = (fin) => { location.hash = `${leccion.id}-${fin}`; };
function leerDireccion(animar = true) {
  const fin = location.hash.slice(1).split('-')[1] ?? '1';
  ui.modo = ['practica', 'preguntas'].includes(fin) ? fin : 'leccion';
  if (ui.modo === 'leccion') ui.paso = Math.min(leccion.pasos.length, Math.max(1, Number.parseInt(fin, 10) || 1)) - 1;
  for (const m of ['leccion', 'practica', 'preguntas']) {
    $(m).hidden = m !== ui.modo;
    $(`modo-${m}`).setAttribute('aria-pressed', m === ui.modo);
  }
  $('codigo-titulo').textContent = { leccion: 'El código completo', practica: 'El código que se ejecutó', preguntas: 'El código completo' }[ui.modo];
  if (ui.modo === 'leccion') mostrarPaso(animar);
  if (ui.modo === 'practica') mostrarPractica();
  if (ui.modo === 'preguntas') { mostrarCodigo({ codigo: [], pseudo: [] }); dibujar({ elementos: ['Pared', 'Techo', 'Puerta'] }, animar); }
}

$('titulo').textContent = leccion.titulo;
$('pasos').innerHTML = leccion.pasos.map((p, i) => `<li><button data-paso="${i + 1}" aria-label="Paso ${i + 1}: ${p.titulo}" title="${p.titulo}">${i + 1}</button></li>`).join('');
crearPreguntas();

const siguiente = () => irA(ui.paso + 1 < leccion.pasos.length ? ui.paso + 2 : 'practica');
const anterior = () => ui.paso > 0 && irA(ui.paso);
$('siguiente').addEventListener('click', siguiente);
$('anterior').addEventListener('click', anterior);
$('pasos').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) irA(b.dataset.paso); });
document.querySelector('nav').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) irA(b.dataset.modo === 'leccion' ? ui.paso + 1 : b.dataset.modo);
});
$('fichas').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  operar('push', b.dataset.parte);
  ($('fichas').querySelector('button:not(:disabled)') ?? $('op-pop')).focus({ preventScroll: true });
});
$('op-pop').addEventListener('click', () => operar('pop'));
$('op-peek').addEventListener('click', () => operar('peek'));
$('op-reiniciar').addEventListener('click', () => { pila = []; fuera = null; llamadas.length = 0; mostrarPractica(); });
$('preguntas').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) responder(b); });
document.querySelector('.codigo-cabeza').addEventListener('click', (e) => {
  const b = e.target.closest('[data-codigo]');
  if (b) { ui.codigo = b.dataset.codigo; mostrarCodigo(); }
});
addEventListener('keydown', (e) => {
  if (ui.modo !== 'leccion' || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('#lineas')) return;
  if (e.key === 'ArrowRight') siguiente();
  if (e.key === 'ArrowLeft') anterior();
});
addEventListener('hashchange', () => leerDireccion());
leerDireccion(false);
