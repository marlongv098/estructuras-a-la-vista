import { crearMonticulo, ejecutar, FalloJava } from '../motor/mini-java.js';
import { agotar } from './memoria-tabla.js';

/**
 * Ejecuta el código del estudiante sobre un arreglo.
 *
 * Caso:
 *   con       cómo se nombra al explicar
 *   datos     arreglo de partida, que el método recibe como `datos` o usa como campo
 *   args      los demás parámetros
 *   queda     cómo debe quedar el arreglo        devuelve  resultado esperado
 *
 * Puede llamar sin mostrarlos a cambiar, subir y hundir, con los parámetros de
 * MonticuloBinario (datos, …) o con los de ColaPrioridad.
 */
function probar(lineas, caso) {
  const datos = [...caso.datos];
  const cambiar = (i, j) => { [datos[i], datos[j]] = [datos[j], datos[i]]; };
  const propios = {
    cambiar: (...a) => cambiar(...a.slice(-2)),
    subir(i) { for (let k = i; k > 0 && datos[k] > datos[(k - 1) >> 1]; k = (k - 1) >> 1) cambiar(k, (k - 1) >> 1); },
    hundir(...a) {
      const [n, i] = a.length > 1 ? a.slice(-2) : [datos.length, a[0]];
      for (let k = i, h; (h = 2 * k + 1) < n; k = h) {
        if (h + 1 < n && datos[h + 1] > datos[h]) h += 1;
        if (datos[k] >= datos[h]) return;
        cambiar(k, h);
      }
    },
  };
  function* entrar(nombre, args) { propios[nombre](...args); }
  const conCampo = !/int\[\] datos/.test(lineas[0]);
  try {
    const r = agotar(ejecutar(lineas, {
      campos: conCampo ? { datos, tamano: datos.length } : {},
      locales: { ...(conCampo ? {} : { datos }), ...caso.args },
      llamar: (nombre, args) => propios[nombre](...args),
      entrar,
      crear: crearMonticulo,
    }));
    return { fallo: null, devuelve: r?.valor, queda: datos };
  } catch (e) {
    if (!(e instanceof FalloJava)) throw e;
    return { fallo: e, queda: datos };
  }
}

export function juzgarMonticulo(lineas, casos) {
  let primero = null;
  for (const caso of casos) {
    const r = { caso, ...probar(lineas, caso) };
    r.bien = !r.fallo
      && (caso.queda === undefined || String(r.queda) === String(caso.queda))
      && (caso.devuelve === undefined || r.devuelve === caso.devuelve);
    if (!r.bien) return r;
    primero ??= r;
  }
  return primero;
}
