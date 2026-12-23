package estructuras;

/** Árbol binario de búsqueda: los menores a la izquierda, los mayores a la derecha y sin repetidos. */
public class ArbolBusqueda {

    static class Nodo {
        int dato;
        Nodo izquierdo;
        Nodo derecho;

        Nodo(int dato) {
            this.dato = dato;
        }
    }

    private Nodo raiz;

    Nodo getRaiz() {
        return raiz;
    }

    /** O(h), donde h es la altura del árbol. */
    public boolean buscar(int dato) {
        Nodo nodo = raiz;
        while (nodo != null && nodo.dato != dato) {
            if (dato < nodo.dato) {
                nodo = nodo.izquierdo;
            } else {
                nodo = nodo.derecho;
            }
        }
        return nodo != null;
    }

    /** O(h). Si el dato ya está, no cambia nada. */
    public void agregar(int dato) {
        raiz = agregarEn(raiz, dato);
    }

    private Nodo agregarEn(Nodo nodo, int dato) {
        if (nodo == null) {
            return new Nodo(dato);
        }
        if (dato < nodo.dato) {
            nodo.izquierdo = agregarEn(nodo.izquierdo, dato);
        }
        if (dato > nodo.dato) {
            nodo.derecho = agregarEn(nodo.derecho, dato);
        }
        return nodo;
    }

    /** O(h). Si el dato no está, no cambia nada. */
    public void eliminar(int dato) {
        raiz = eliminarEn(raiz, dato);
    }

    private Nodo eliminarEn(Nodo nodo, int dato) {
        if (nodo == null) {
            return null;
        }
        if (dato < nodo.dato) {
            nodo.izquierdo = eliminarEn(nodo.izquierdo, dato);
            return nodo;
        }
        if (dato > nodo.dato) {
            nodo.derecho = eliminarEn(nodo.derecho, dato);
            return nodo;
        }
        if (nodo.izquierdo == null) {
            return nodo.derecho;
        }
        if (nodo.derecho == null) {
            return nodo.izquierdo;
        }
        Nodo sucesor = minimo(nodo.derecho);
        nodo.dato = sucesor.dato;
        nodo.derecho = eliminarEn(nodo.derecho, sucesor.dato);
        return nodo;
    }

    private Nodo minimo(Nodo nodo) {
        while (nodo.izquierdo != null) {
            nodo = nodo.izquierdo;
        }
        return nodo;
    }
}
