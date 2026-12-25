import { Ejercicios, Leccion, Luna, Marca, Menu, Practica, Sol } from './Iconos.jsx';

export const MODOS_ANEXO = [['leccion', 'Teoría', Leccion], ['ejercicios', 'Ejercicios', Ejercicios]];
const MODOS = [['leccion', 'Lección', Leccion], ['practica', 'Práctica libre', Practica], ['ejercicios', 'Ejercicios', Ejercicios]];

export function Encabezado({ modos = MODOS, modo, onModo, tema, onTema, menu, onMenu }) {
  const oscuro = tema === 'oscuro';
  return (
    <header>
      <button className="cuadro abrir-indice" onClick={onMenu} aria-expanded={menu} aria-controls="indice" aria-label="Índice"><Menu /></button>
      <a className="marca" href="#simples-1"><Marca /><span>Estructuras <mark>a la vista</mark></span></a>
      <nav className="modos" aria-label="Partes de la sección">
        {modos.map(([id, nombre, Dibujo]) => (
          <button key={id} id={`modo-${id}`} aria-label={nombre} title={nombre} onClick={() => onModo(id)} aria-current={modo === id ? 'page' : undefined}><Dibujo /><span>{nombre}</span></button>
        ))}
      </nav>
      <a className="credito" href="https://byte-sized-algorithms.vercel.app/"><small>inspirado en</small>Algo Lab</a>
      <button className="cuadro" onClick={onTema} aria-label={oscuro ? 'Usar tema claro' : 'Usar tema oscuro'}>{oscuro ? <Sol /> : <Luna />}</button>
    </header>
  );
}
