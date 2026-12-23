package estructuras;

import estructuras.ArbolBinario.Nodo;

/** Ancestro común más cercano de dos datos que están en el árbol. */
public class AncestroComun {

    /** O(n) en tiempo; la recursión usa tanta memoria como la altura. */
    public static <T> Nodo<T> ancestro(Nodo<T> nodo, T a, T b) {
        if (nodo == null || nodo.dato.equals(a) || nodo.dato.equals(b)) {
            return nodo;
        }
        Nodo<T> izquierdo = ancestro(nodo.izquierdo, a, b);
        Nodo<T> derecho = ancestro(nodo.derecho, a, b);
        if (izquierdo != null && derecho != null) {
            return nodo;
        }
        if (izquierdo != null) {
            return izquierdo;
        }
        return derecho;
    }
}
