import { anchoPuntero, crearBloque, crearFicha, crearPuntero, crearRama, grupo, mover, trazo, vestirFicha } from './arbol.js';
import { piso } from './piso.js';
import { crearTransicion } from './transicion.js';

const PASO = 84; // distancia en pantalla entre nodos vecinos
const PISO = 112;
const CELDA = 58;
const DURACION = 800;
const n1 = (n) => n.toFixed(1);

export const padre = (i) => (i - 1) >> 1;
const nivel = (i) => Math.floor(Math.log2(i + 1));

/** Datos que van antes que su padre dentro de las primeras n casillas: ahí se rompe la regla. */
const rotos = (datos, n, menor) => datos.slice(0, n).filter((x, i) => i > 0 && (menor ? x < datos[padre(i)] : x > datos[padre(i)]));

/** Estado con un solo montículo. `n` es cuántas casillas le pertenecen; las demás ya están fijas. */
export function monton(datos, { n = datos.length, menor = false, ...mas } = {}) {
  return { monticulos: [{ datos, n }], malas: rotos(datos, n, menor), ...mas };
}
/** Las dos mitades de la mediana. */
export function mitades(menores, mayores, mas = {}) {
  return {
    monticulos: [{ nombre: 'menores', datos: menores, n: menores.length }, { nombre: 'mayores', datos: mayores, n: mayores.length }],
    malas: [...rotos(menores, menores.length, false), ...rotos(mayores, mayores.length, true)],
    ...mas,
  };
}

/** Puesto de cada casilla, de izquierda a derecha, en un árbol completo de n nodos. */
function puestos(n) {
  const r = [];
  let c = 0;
  (function ir(i) {
    if (i >= n) return;
    ir(2 * i + 1);
    r[i] = c;
    c += 1;
    ir(2 * i + 2);
  })(0);
  return r;
}

/**
 * Escena de un montículo: el árbol y, debajo, el arreglo donde se guarda.
 * La ficha de cada nodo es su casilla. Ramas y fichas no se mueven: cambian los datos.
 *
 * Estado:
 *   monticulos  [{ nombre?, datos, n }], uno o dos
 *   activo?     dato o lista de datos resaltados
 *   via?        datos cuya rama hacia el padre se resalta
 *   malas?      datos que rompen la regla; su ficha va en rojo
 *   punteros?   { nombre: dato }
 */
export function crearEscenaMonticulo(svg, leccion = {}) {
  svg.innerHTML = piso();
  const [capaRamas, capaBloques, capaArreglo, capaValores, capaSenales] = ['ramas', 'bloques', 'arreglo', 'valores', 'senales'].map((c) => grupo(c, svg));
  const [ramas, bloques, casillas, valores, senales, rotulos] = Array.from({ length: 6 }, () => new Map());
  const { terminar, empezar, llevar, correr } = crearTransicion(DURACION);
  let filas = 3;
  const encuadrar = ({ filas: f = leccion.filas ?? 3 } = {}) => { filas = f; };
  encuadrar();

  const crearCasilla = (clave) => {
    const g = grupo('hueco', capaArreglo);
    g.innerHTML = `<rect x="${-CELDA / 2}" width="${CELDA}" height="42"/><text y="62" text-anchor="middle">${clave.split('.')[1]}</text>`;
    return g;
  };
  const crearTexto = (clase, capa) => (clave, meta) => {
    const g = grupo(clase, capa);
    g.innerHTML = '<text text-anchor="middle"></text>';
    g.firstChild.textContent = meta.texto;
    return g;
  };

  function mostrar(estado, { animar = true } = {}) {
    empezar();
    const lista = (l) => [l ?? []].flat().map(String);
    const [activos, via, malas] = [lista(estado.activo), lista(estado.via), lista(estado.malas)];
    const caben = estado.monticulos.map((m) => Math.max(m.datos.length, estado.monticulos.length > 1 ? 3 : 1));
    const anchos = caben.map((c) => Math.max(c * CELDA, (c - 1) * PASO + 124));
    const total = anchos.reduce((a, b) => a + b, 0) + (anchos.length - 1) * 60;
    const altas = Math.max(filas, ...caben.map((c) => nivel(c - 1) + 1));
    const base = altas * PISO + 30;

    const metas = { ramas: new Map(), bloques: new Map(), casillas: new Map(), valores: new Map(), senales: new Map(), rotulos: new Map() };
    const donde = {};
    let x0 = -total / 2;
    estado.monticulos.forEach((m, h) => {
      const medio = x0 + anchos[h] / 2;
      x0 += anchos[h] + 60;
      const p = puestos(caben[h]);
      const lugar = (i) => [medio + (p[i] - (caben[h] - 1) / 2) * PASO, nivel(i) * PISO];
      const celda = (i) => [medio + (i - (caben[h] - 1) / 2) * CELDA, base];
      for (let i = 0; i < caben[h]; i += 1) {
        const dato = m.datos[i];
        const fijo = i >= m.n && dato !== undefined;
        const activo = dato !== undefined && activos.includes(String(dato));
        metas.casillas.set(`${h}.${i}`, { v: celda(i), vestir: (g) => { g.classList.toggle('activo', activo); g.classList.toggle('fijo', fijo); } });
        if (dato === undefined) continue;
        // El código de un ejercicio puede dejar un dato repetido.
        let clave = String(dato);
        while (metas.valores.has(clave)) clave += "'";
        const [cx, cy] = celda(i);
        metas.valores.set(clave, { v: [cx, cy + 28], texto: dato, vestir: (g) => { g.classList.toggle('activo', activo); g.classList.toggle('fijo', fijo); } });
        if (fijo) continue;
        const v = lugar(i);
        donde[clave] = v;
        metas.bloques.set(clave, { v, texto: dato, vestir: (g) => g.classList.toggle('activo', activo) });
        metas.senales.set(`ficha.${h}.${i}`, { v, vestir: vestirFicha(i, malas.includes(String(dato))) });
        if (i) metas.ramas.set(`${h}.${i}`, { v: [...lugar(padre(i)), ...v], vestir: (g) => g.classList.toggle('viva', via.includes(String(dato))) });
      }
      if (m.nombre) metas.rotulos.set(m.nombre, { v: [medio, base + 90], texto: m.nombre });
    });
    // Si dos punteros señalan el mismo nodo, van uno al lado del otro hacia la izquierda: a la derecha está la figura.
    const bordes = {};
    for (const [nombre, d] of Object.entries(estado.punteros ?? {})) {
      if (!donde[d]) continue;
      const mitad = anchoPuntero(nombre) / 2;
      const x = d in bordes ? bordes[d] - 4 - mitad : donde[d][0];
      bordes[d] = x - mitad;
      metas.senales.set(`puntero.${nombre}`, { v: [x, donde[d][1] - 10], vestir: (g) => g.classList.add('nueva') });
    }

    const quieta = (v) => v;
    llevar(ramas, metas.ramas, () => crearRama(capaRamas), trazo, quieta);
    llevar(bloques, metas.bloques, (_, m) => crearBloque(m.texto, capaBloques), mover, ([x, y]) => [x, y - 50]);
    for (const clave of metas.bloques.keys()) capaBloques.append(bloques.get(clave).nodo);
    llevar(casillas, metas.casillas, crearCasilla, mover, quieta);
    llevar(valores, metas.valores, crearTexto('dato', capaValores), mover, quieta);
    llevar(rotulos, metas.rotulos, crearTexto('mitad', capaArreglo), mover, quieta);
    llevar(senales, metas.senales, (clave) => (clave.startsWith('ficha.') ? crearFicha(capaSenales) : crearPuntero(clave.slice(8), capaSenales)), mover, quieta);

    const ancho = Math.max(total + 70, 620);
    // Con dos montículos, el de la derecha necesita libre la esquina del dibujo.
    const techo = metas.rotulos.size ? 210 : 84;
    svg.setAttribute('viewBox', `${n1(-ancho / 2)} ${-techo} ${n1(ancho)} ${base + techo + (metas.rotulos.size ? 104 : 82)}`);
    correr(animar);
  }
  return { mostrar, terminar, encuadrar };
}

export function describirMonticulo(e) {
  return [
    ...e.monticulos.map((m) => {
      const datos = m.datos.slice(0, m.n);
      return `${m.nombre ? `Montículo ${m.nombre}` : 'Montículo'}${datos.length ? `, desde la casilla 0: ${datos.join(', ')}` : ' vacío'}${m.n < m.datos.length ? `. Ya en su lugar: ${m.datos.slice(m.n).join(', ')}` : ''}`;
    }),
    ...Object.entries(e.punteros ?? {}).map(([n, d]) => `${n} señala ${d}`),
    e.malas?.length && `rompen la regla: ${e.malas.join(', ')}`,
    e.salida?.length && `salida: ${e.salida.join(', ')}`,
    e.aviso,
  ].filter(Boolean).join('. ');
}

/** Variables de un estado. Los punteros se leen como números de casilla. */
export function variablesMonticulo(e) {
  const casilla = (d) => String(e.monticulos.map((m) => m.datos.indexOf(d)).find((i) => i >= 0));
  return [
    ...Object.entries(e.punteros ?? {}).map(([n, d]) => [n, casilla(d)]),
    ...Object.entries(e.vars ?? {}).map(([n, v]) => [n, String(v)]),
    ...(e.salida ? [['salida', e.salida.join(', ') || 'vacía']] : []),
  ];
}

/** Urgencias: el orden en que saldrían, del puntaje más alto al más bajo. */
export function pintarUrgencias(svg, e) {
  const { datos, n } = e.monticulos[0];
  const orden = datos.slice(0, n).sort((a, b) => b - a);
  const paso = Math.min(20, 134 / Math.max(1, orden.length));
  svg.innerHTML = `<path class="p-suelo" d="M4 88H150"/><text x="77" y="22" text-anchor="middle">${orden.length ? `Sigue: ${orden[0]}` : 'Nadie en espera'}</text>${orden.map((d, i) => {
    const x = 77 + (i - (orden.length - 1) / 2) * paso;
    return `<path class="q-persona${i ? '' : ' primera'}" d="M${n1(x - 6)} 88V68a6 6 0 0 1 12 0V88Z"/><circle class="q-persona${i ? '' : ' primera'}" cx="${n1(x)}" cy="52" r="5.5"/><text x="${n1(x)}" y="102" text-anchor="middle">${d}</text>`;
  }).join('')}`;
  svg.setAttribute('aria-label', orden.length ? `Orden de atención: ${orden.join(', ')}` : 'Urgencias sin pacientes');
}

/** El arreglo como barras; las que ya están en su lugar van en color. */
export function pintarBarras(svg, e) {
  const { datos, n } = e.monticulos[0];
  const w = Math.min(20, 138 / Math.max(1, datos.length));
  const mayor = Math.max(1, ...datos);
  const x0 = 77 - (datos.length * w) / 2;
  const listos = datos.length - n;
  svg.innerHTML = `<text x="77" y="18" text-anchor="middle">${listos ? `${listos} en su lugar` : 'Sin ordenar'}</text>${datos.map((d, i) => {
    const h = 8 + (d / mayor) * 68;
    return `<rect class="a-caja${i >= n ? ' activo' : ''}" x="${n1(x0 + i * w)}" y="${n1(104 - h)}" width="${n1(w)}" height="${n1(h)}"/>`;
  }).join('')}`;
  svg.setAttribute('aria-label', `Arreglo: ${datos.join(', ')}. ${listos} en su lugar`);
}

/** Los datos de entrada, en una o varias filas. Los usados van tachados y el último, en color. */
export function pintarEntrada(svg, { entrada = [] }) {
  const w = 24;
  svg.innerHTML = `<text x="77" y="20" text-anchor="middle">${entrada.length > 1 ? 'Listas ordenadas' : 'Van llegando'}</text>${entrada.map(({ datos, usados, ultimo }, f) => {
    const y = entrada.length > 1 ? 30 + f * 25 : 52;
    const x0 = 77 - (datos.length * w) / 2;
    return datos.map((d, i) => `<rect class="a-caja${d === ultimo ? ' activo' : ''}${i < usados ? ' usada' : ''}" x="${n1(x0 + i * w)}" y="${y}" width="${w}" height="22"/><text${i < usados && d !== ultimo ? ' class="usada"' : ''} x="${n1(x0 + (i + 0.5) * w)}" y="${y + 15}" text-anchor="middle">${d}</text>`).join('');
  }).join('')}`;
  svg.setAttribute('aria-label', entrada.map((f) => `${f.datos.join(', ')}; usados ${f.usados}`).join('. '));
}
