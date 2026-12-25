import { useEffect, useState } from 'react';
import { guardado } from './datos.js';

/** Estado que se recuerda en el navegador. */
export function usePreferencia(clave, inicial) {
  const [valor, poner] = useState(() => guardado.leer(clave, inicial));
  useEffect(() => guardado.poner(clave, valor), [clave, valor]);
  return [valor, poner];
}
