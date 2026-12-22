const Icono = ({ children }) => <svg className="icono" viewBox="0 0 24 24" aria-hidden="true">{children}</svg>;

export const Leccion = () => <Icono><path d="M4 5h6a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h6z" /></Icono>;
export const Practica = () => <Icono><path d="M7 4v16l12-8z" /></Icono>;
export const Ejercicios = () => <Icono><path d="M4 6l2 2 3-4M4 16l2 2 3-4M13 6h7M13 17h7" /></Icono>;
export const Menu = () => <Icono><path d="M4 7h16M4 12h16M4 17h16" /></Icono>;
export const Sol = () => <Icono><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" /></Icono>;
export const Luna = () => <Icono><path d="M19 14.5A8 8 0 0 1 9.5 5a8 8 0 1 0 9.5 9.5z" /></Icono>;
export const Derecha = () => <Icono><path d="M5 12h14M13 6l6 6-6 6" /></Icono>;
export const Izquierda = () => <Icono><path d="M19 12H5M11 6l-6 6 6 6" /></Icono>;
export const Angulo = () => <Icono><path d="M9 6l6 6-6 6" /></Icono>;
export const Visto = () => <Icono><path d="M5 12.5l4.5 4.5L19 7.5" /></Icono>;
// Dos nodos enlazados: la marca del libro.
export const Marca = () => <svg className="logo" viewBox="0 0 34 34" aria-hidden="true"><rect x="3" y="4" width="17" height="11" rx="2.5" /><rect x="14" y="19" width="17" height="11" rx="2.5" className="lleno" /><path d="M16 9.5h8.5V17" /></svg>;
