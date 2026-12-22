import { useEffect, useMemo, useReducer, useState } from 'react';
import { escritas, guardado, sesionDe } from './datos.js';
import { Encabezado } from './componentes/Encabezado.jsx';
import { Indice } from './componentes/Indice.jsx';
import { Escenario } from './componentes/Escenario.jsx';
import { LineaPasos } from './componentes/LineaPasos.jsx';
import { Codigo } from './componentes/Codigo.jsx';
import { Variables } from './componentes/Variables.jsx';
import { TextoPaso } from './componentes/TextoPaso.jsx';
import { ControlesPractica, Registro, vistaPractica } from './componentes/Practica.jsx';
import { Ejercicio, pasosEjercicios, vistaEjercicio } from './componentes/Ejercicio.jsx';
import { Comparador, DISENO } from './componentes/Comparador.jsx';

const MODOS = ['leccion', 'practica', 'ejercicios'];

/** Dirección: #simples-3, #simples-practica, #simples-ejercicios */
function leerRuta() {
  const [id, fin = '1'] = location.hash.slice(1).split('-');
  const seccion = escritas.find((s) => s.leccion.id === id) ?? escritas[0];
  if (MODOS.includes(fin)) return { seccion, modo: fin, paso: 0 };
  const paso = Math.min(seccion.leccion.pasos.length, Math.max(1, Number.parseInt(fin, 10) || 1)) - 1;
  return { seccion, modo: 'leccion', paso };
}
function useRuta() {
  const [ruta, poner] = useState(leerRuta);
  useEffect(() => {
    const alCambiar = () => poner(leerRuta());
    addEventListener('hashchange', alCambiar);
    return () => removeEventListener('hashchange', alCambiar);
  }, []);
  return ruta;
}
function usePreferencia(clave, inicial) {
  const [valor, poner] = useState(() => guardado.leer(clave, inicial));
  useEffect(() => guardado.poner(clave, valor), [clave, valor]);
  return [valor, poner];
}

export function App() {
  const { seccion, modo, paso } = useRuta();
  const { leccion } = seccion;
  const [tema, ponerTema] = usePreferencia('tema', 'oscuro');
  const [diseno, ponerDiseno] = usePreferencia('diseno', DISENO);
  const [leidas, ponerLeidas] = usePreferencia('leidas', []);
  const [menu, ponerMenu] = useState(false);
  // Las sesiones guardan objetos que cambian por dentro; esto vuelve a pintar.
  const [version, refrescar] = useReducer((n) => n + 1, 0);
  const sesion = sesionDe(seccion);

  const ultimo = leccion.pasos.length - 1;
  const ir = (fin) => { location.hash = `${leccion.id}-${fin}`; };
  const siguiente = () => ir(paso < ultimo ? paso + 2 : 'practica');
  const anterior = () => paso > 0 && ir(paso);

  useEffect(() => {
    document.documentElement.dataset.tema = tema;
    document.documentElement.dataset.paleta = diseno.paleta;
  }, [tema, diseno.paleta]);
  useEffect(() => {
    document.title = `${leccion.corto} · Estructuras a la vista`;
    scrollTo(0, 0);
    ponerMenu(false);
  }, [leccion]);
  useEffect(() => {
    if (modo === 'leccion' && paso === ultimo) ponerLeidas((l) => (l.includes(leccion.id) ? l : [...l, leccion.id]));
  }, [leccion, modo, paso, ultimo, ponerLeidas]);
  useEffect(() => {
    if (modo !== 'leccion') return undefined;
    const alTeclear = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('.lineas, .indice, select')) return;
      if (e.key === 'ArrowRight') siguiente();
      if (e.key === 'ArrowLeft') anterior();
    };
    addEventListener('keydown', alTeclear);
    return () => removeEventListener('keydown', alTeclear);
  });

  // Qué muestra el diagrama y qué líneas se resaltan, según lo que se esté haciendo.
  const vista = useMemo(() => {
    if (modo === 'practica') return vistaPractica(leccion, sesion.practica);
    if (modo === 'ejercicios') return vistaEjercicio(seccion, sesion.ejercicios);
    const p = leccion.pasos[paso];
    return { estado: p.estado, medidas: { ...leccion, ...p.medidas }, marcas: [p.codigo, p.pseudo] };
    // `version` cambia cuando la sesión lo hace.
  }, [seccion, leccion, modo, paso, sesion, version]);

  const codigo = <Codigo key="codigo" titulo={modo === 'practica' ? 'Lo que se ejecutó' : 'Código'} java={seccion.java} pseudocodigo={leccion.pseudocodigo} marcas={vista.marcas} />;
  const variables = <Variables key="variables" tipo={leccion.escena} estado={vista.estado} />;
  const texto = modo === 'leccion'
    ? <TextoPaso key="texto" leccion={leccion} paso={paso} onSiguiente={siguiente} onAnterior={anterior} />
    : <Registro key="texto" practica={sesion.practica} />;

  return (
    <div className="libro" data-orden={diseno.orden}>
      <Encabezado modo={modo} onModo={(m) => ir(m === 'leccion' ? 1 : m)} tema={tema} onTema={() => ponerTema(tema === 'oscuro' ? 'claro' : 'oscuro')} menu={menu} onMenu={() => ponerMenu(!menu)} />
      {import.meta.env.MODE === 'vista' && <Comparador diseno={diseno} onCambio={ponerDiseno} />}
      <main>
        <Indice actual={seccion} leidas={leidas} abierto={menu} />
        <section className="tarjeta grafico" aria-label="Ejemplo gráfico">
          <Escenario key={leccion.id} seccion={seccion} vista={vista} />
          {modo === 'leccion' && <LineaPasos titulo="En esta sección" pasos={leccion.pasos.map((p) => ({ titulo: p.titulo }))} actual={paso} onIr={(i) => ir(i + 1)} teclas />}
          {modo === 'practica' && <ControlesPractica practica={sesion.practica} onCambio={refrescar} />}
          {modo === 'ejercicios' && <LineaPasos titulo="Ejercicios" pasos={pasosEjercicios(seccion, sesion.ejercicios)} actual={sesion.ejercicios.cual} onIr={(i) => { sesion.ejercicios.cual = i; refrescar(); }} />}
        </section>
        <div className="columna">
          {modo === 'ejercicios'
            ? <Ejercicio key={`${leccion.id}-${sesion.ejercicios.cual}`} seccion={seccion} sesion={sesion.ejercicios} onCambio={refrescar} />
            : diseno.orden === 'codigo' ? [codigo, texto, variables] : [texto, codigo, variables]}
        </div>
      </main>
    </div>
  );
}
