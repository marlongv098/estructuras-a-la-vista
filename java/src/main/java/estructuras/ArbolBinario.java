package estructuras;

/** Árbol binario: cada nodo tiene hasta dos hijos, sin un orden entre los datos. */
public class ArbolBinario<T> {

    static class Nodo<T> {
        T dato;
        Nodo<T> izquierdo;
        Nodo<T> derecho;

        Nodo(T dato) {
            this.dato = dato;
        }
    }

    private Nodo<T> raiz;

    public ArbolBinario(T dato) {
        raiz = new Nodo<>(dato);
    }

    Nodo<T> getRaiz() {
        return raiz;
    }

    /** Cuelga un dato del padre indicado, primero a la izquierda. O(n), por la búsqueda. */
    public boolean agregar(T padre, T dato) {
        Nodo<T> nodo = buscar(raiz, padre);
        if (nodo == null) {
            return false;
        }
        if (nodo.izquierdo == null) {
            nodo.izquierdo = new Nodo<>(dato);
            return true;
        }
        if (nodo.derecho == null) {
            nodo.derecho = new Nodo<>(dato);
            return true;
        }
        return false;
    }

    /** O(n): sin orden entre los datos, puede hacer falta mirar todos los nodos. */
    public boolean contiene(T dato) {
        return buscar(raiz, dato) != null;
    }

    private Nodo<T> buscar(Nodo<T> nodo, T dato) {
        if (nodo == null || nodo.dato.equals(dato)) {
            return nodo;
        }
        Nodo<T> hallado = buscar(nodo.izquierdo, dato);
        if (hallado != null) {
            return hallado;
        }
        return buscar(nodo.derecho, dato);
    }

    /** O(n): visita cada nodo una vez. */
    public int size() {
        return contar(raiz);
    }

    private int contar(Nodo<T> nodo) {
        if (nodo == null) {
            return 0;
        }
        return 1 + contar(nodo.izquierdo) + contar(nodo.derecho);
    }
}
