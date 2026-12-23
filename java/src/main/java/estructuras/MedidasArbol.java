package estructuras;

import estructuras.ArbolBinario.Nodo;

/** Altura y profundidad, contadas en ramas. */
public class MedidasArbol {

    /** Ramas hasta la hoja más lejana. Una hoja mide 0 y un árbol vacío, -1. O(n). */
    public static <T> int altura(Nodo<T> nodo) {
        if (nodo == null) {
            return -1;
        }
        int izquierda = altura(nodo.izquierdo);
        int derecha = altura(nodo.derecho);
        return 1 + Math.max(izquierda, derecha);
    }

    /** Ramas desde la raíz hasta el dato, o -1 si no está. O(n). */
    public static <T> int profundidad(Nodo<T> nodo, T dato) {
        if (nodo == null) {
            return -1;
        }
        if (nodo.dato.equals(dato)) {
            return 0;
        }
        int ramas = profundidad(nodo.izquierdo, dato);
        if (ramas == -1) {
            ramas = profundidad(nodo.derecho, dato);
        }
        if (ramas == -1) {
            return -1;
        }
        return ramas + 1;
    }
}
