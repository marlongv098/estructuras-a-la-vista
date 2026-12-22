import './estilo.css';
import { lecciones } from './lecciones/index.js';
import { practicas } from './practicas/index.js';
import { crearEscenaPila } from './escenas/pila.js';
import { crearEscenaLista, describirLista } from './escenas/lista.js';
import { pintarDibujo } from './escenas/dibujo.js';
import { pintarMapa } from './escenas/mapa.js';
import { buscarLineas, extraerMetodo, limpiarJava, pintarCodigo, sinSangria } from './codigo.js';

const fuentes = import.meta.glob('../java/src/main/java/estructuras/*.java', { query: '?raw', import: 'default', eager: true });
const $ = (id) => document.getElementById(id);
const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');

// Cada tipo de escena: el diagrama, el dibujo que lo acompaña y su descripción.
const ESCENAS = {
  pila: {
    crear: (svg, l) => crearEscenaPila(svg, l),
    pie: 'El dibujo',
    acompanar: (svg, e) => pintarDibujo(svg, e.elementos),
    describir: (e) => [
      e.elementos.length ? `Pila, del fondo al tope: ${e.elementos.join(', ')}` : 'Pila vacía',
      e.fuera && `acaba de salir ${e.fuera}`,
      e.aviso,
    ].filter(Boolean).join('. '),
  },
  lista: { crear: (svg, l) => crearEscenaLista(svg, l), pie: 'El mapa', acompanar: pintarMapa, describir: describirLista },
};

const ui = { modo: 'leccion', paso: 0, codigo: 'java', marcas: [[], []] };
let leccion = null;
let escena = null;
let java = [];
// Lo que hace el estudiante en cada lección se conserva mientras la página esté abierta.
const sesiones = new Map();

function abrirLeccion(l) {
  if (leccion === l) return;
  leccion = l;
  ui.paso = 0;
  const lineas = limpiarJava(fuentes[`../java/src/main/java/estructuras/${l.java}.java`]).split('\n');
  java = l.metodo ? extraerMetodo(lineas, l.metodo) : lineas;
  escena?.terminar();
  $('diagrama').setAttribute('class', l.escena);
  escena = ESCENAS[l.escena].crear($('diagrama'), l);
  $('titulo').textContent = l.titulo;
  $('pie').textContent = ESCENAS[l.escena].pie;
  $('leyenda').hidden = !l.doble;
  document.title = `${l.corto} · Estructuras a la vista`;
  $('pasos').innerHTML = l.pasos.map((p, i) => `<li><button data-paso="${i + 1}" aria-label="Paso ${i + 1}: ${p.titulo}" title="${p.titulo}">${i + 1}</button></li>`).join('');
  $('temario').innerHTML = lecciones.map((x) => `<a href="#${x.id}-1"${x === l ? ' aria-current="page"' : ''}>${x.corto}</a>`).join('');
  $('temario').querySelector('[aria-current]').scrollIntoView({ block: 'nearest', inline: 'nearest' });
  if (!sesiones.has(l.id)) sesiones.set(l.id, { practica: practicas[l.id](), llamadas: [], dato: null });
  crearPreguntas();
}

function dibujar(estado, animar = true) {
  const tipo = ESCENAS[leccion.escena];
  escena.mostrar(estado, { animar: animar && !sinMovimiento.matches });
  tipo.acompanar($('dibujo'), estado);
  $('diagrama').setAttribute('aria-label', `${tipo.describir(estado)}.`);
}

function mostrarCodigo(marcas = ui.marcas) {
  ui.marcas = marcas;
  const esJava = ui.codigo === 'java';
  const lineas = esJava ? java : leccion.pseudocodigo;
  const marcadas = new Set(esJava ? marcas[0].flatMap((f) => buscarLineas(java, f)) : marcas[1].map((n) => n - 1));
  $('lineas').innerHTML = pintarCodigo(lineas, (_, i) => marcadas.has(i));
  const clave = lineas.filter((_, i) => marcadas.has(i));
  $('clave').hidden = !clave.length;
  $('clave').innerHTML = clave.length ? pintarCodigo(sinSangria(clave), () => false) : '';
  for (const b of document.querySelectorAll('[data-codigo]')) b.setAttribute('aria-pressed', b.dataset.codigo === ui.codigo);
}

/* Lección */
function mostrarPaso(animar) {
  const paso = leccion.pasos[ui.paso];
  escena.encuadrar?.(leccion.columnas);
  $('cuenta').textContent = `Paso ${ui.paso + 1} de ${leccion.pasos.length}`;
  $('paso-titulo').textContent = paso.titulo;
  $('paso-texto').innerHTML = paso.texto.map((t) => `<p>${t}</p>`).join('');
  $('anterior').disabled = ui.paso === 0;
  $('siguiente').textContent = ui.paso === leccion.pasos.length - 1 ? 'Ir a la práctica' : 'Siguiente';
  [...$('pasos').querySelectorAll('button')].forEach((b, i) => {
    b.classList.toggle('visto', i <= ui.paso);
    if (i === ui.paso) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
  });
  mostrarCodigo([paso.codigo, paso.pseudo]);
  dibujar(paso.estado, animar);
}

/* Práctica libre */
function mostrarPractica({ estado, codigo = [[], []] } = {}, animar = true) {
  const s = sesiones.get(leccion.id);
  const p = s.practica;
  escena.encuadrar?.(p.columnas);
  // Si el dato elegido ya está, se pasa al primero que se pueda agregar.
  if (!s.dato) s.dato = p.opciones.find((o) => !p.contiene(o)) ?? p.opciones[0];
  $('practica-titulo').textContent = p.titulo;
  $('registro-titulo').textContent = p.registro ?? 'Llamadas';
  $('practica-intro').textContent = p.intro;
  $('fichas').hidden = !p.opciones.length;
  $('fichas').innerHTML = p.opciones.map((o) => `<button id="dato-${o}" data-dato="${o}" aria-pressed="${o === s.dato}">${o}</button>`).join('');
  $('operaciones').innerHTML = p.operaciones.map((o) => {
    const apagado = (o.nuevo && p.contiene(s.dato)) || p.terminada?.();
    return `<button id="op-${o.id}" data-op="${o.id}" class="principal"${apagado ? ' disabled' : ''}>${o.texto ?? `${o.id}(${o.conDato ? `"${s.dato}"` : ''})`}</button>`;
  }).join('') + '<button id="op-reiniciar" data-op="reiniciar">Reiniciar</button>';
  $('registro').innerHTML = s.llamadas.length
    ? s.llamadas.map((l) => `<li${l.fallo ? ' class="fallo"' : ''}>${l.texto}</li>`).join('')
    : '<li>Aún no has ejecutado nada.</li>';
  mostrarCodigo(codigo);
  dibujar(estado ?? p.estado(), animar);
}
function operar(op) {
  const s = sesiones.get(leccion.id);
  if (op === 'reiniciar') {
    s.practica.reiniciar();
    s.llamadas = [];
    s.dato = null;
    mostrarPractica();
  } else {
    const r = s.practica.ejecutar(op, s.dato);
    s.llamadas.unshift(r);
    if (s.practica.operaciones.find((o) => o.id === op).nuevo && !r.fallo) s.dato = null;
    mostrarPractica(r);
  }
  const boton = $(`op-${op}`);
  (boton.disabled ? $('op-reiniciar') : boton).focus({ preventScroll: true });
}

/* Preguntas */
function crearPreguntas() {
  const sigue = lecciones[lecciones.indexOf(leccion) + 1];
  $('preguntas').innerHTML = '<h2>Comprueba lo que entendiste</h2>' + leccion.preguntas.map((q, i) => `
    <fieldset class="pregunta" data-q="${i}"><legend>${q.texto}</legend>
    ${q.opciones.map((o, j) => `<button data-o="${j}">${o}</button>`).join('')}
    <p role="status"></p></fieldset>`).join('')
    + (sigue ? `<a class="sigue" href="#${sigue.id}-1">Siguiente lección: ${sigue.corto}</a>` : '');
}
function responder(boton) {
  const cuadro = boton.closest('.pregunta');
  const q = leccion.preguntas[cuadro.dataset.q];
  const acierto = Number(boton.dataset.o) === q.correcta;
  boton.classList.add(acierto ? 'bien' : 'mal');
  boton.disabled = true;
  if (acierto) for (const b of cuadro.querySelectorAll('button')) b.disabled = true;
  cuadro.querySelector('p').textContent = acierto ? `Correcto. ${q.porque}` : 'No es esa. Dibújalo paso a paso e intenta de nuevo.';
}

/* Navegación: #simples-3, #simples-practica, #simples-preguntas */
const irA = (fin) => { location.hash = `${leccion.id}-${fin}`; };
function leerDireccion(animar = true) {
  const [id, fin = '1'] = location.hash.slice(1).split('-');
  const nueva = lecciones.find((l) => l.id === id) ?? lecciones[0];
  const cambia = nueva !== leccion;
  abrirLeccion(nueva);
  ui.modo = ['practica', 'preguntas'].includes(fin) ? fin : 'leccion';
  if (ui.modo === 'leccion') ui.paso = Math.min(leccion.pasos.length, Math.max(1, Number.parseInt(fin, 10) || 1)) - 1;
  for (const m of ['leccion', 'practica', 'preguntas']) {
    $(m).hidden = m !== ui.modo;
    $(`modo-${m}`).setAttribute('aria-pressed', m === ui.modo);
  }
  const mover = animar && !cambia;
  if (cambia && animar) scrollTo(0, 0);
  $('codigo-titulo').textContent = ui.modo === 'practica' ? 'El código que se ejecutó' : 'El código completo';
  if (ui.modo === 'leccion') mostrarPaso(mover);
  if (ui.modo === 'practica') mostrarPractica({}, mover);
  if (ui.modo === 'preguntas') {
    escena.encuadrar?.(leccion.columnas);
    mostrarCodigo([[], []]);
    dibujar(leccion.pasos[0].estado, mover);
  }
}

const alClic = (elemento, selector, hacer) => elemento.addEventListener('click', (e) => {
  const b = e.target.closest(selector);
  if (b) hacer(b);
});
const siguiente = () => irA(ui.paso + 1 < leccion.pasos.length ? ui.paso + 2 : 'practica');
const anterior = () => ui.paso > 0 && irA(ui.paso);
$('siguiente').addEventListener('click', siguiente);
$('anterior').addEventListener('click', anterior);
alClic($('pasos'), 'button', (b) => irA(b.dataset.paso));
alClic(document.querySelector('header nav'), 'button', (b) => irA(b.dataset.modo === 'leccion' ? ui.paso + 1 : b.dataset.modo));
alClic($('fichas'), 'button', (b) => {
  sesiones.get(leccion.id).dato = b.dataset.dato;
  mostrarPractica();
  $(b.id).focus({ preventScroll: true });
});
alClic($('operaciones'), 'button', (b) => operar(b.dataset.op));
alClic($('preguntas'), '.pregunta button', responder);
alClic(document.querySelector('.codigo-cabeza'), '[data-codigo]', (b) => { ui.codigo = b.dataset.codigo; mostrarCodigo(); });
addEventListener('keydown', (e) => {
  if (ui.modo !== 'leccion' || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('#lineas, .temario')) return;
  if (e.key === 'ArrowRight') siguiente();
  if (e.key === 'ArrowLeft') anterior();
});
addEventListener('hashchange', () => leerDireccion());
leerDireccion(false);
