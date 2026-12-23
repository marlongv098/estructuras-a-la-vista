package estructuras;

import static estructuras.RotacionesAVL.equilibrar;

import estructuras.RotacionesAVL.Nodo;

/** Árbol de búsqueda que se equilibra solo. Sus tres operaciones cuestan O(log n). */
public class ArbolAVL {

    private Nodo raiz;

    Nodo getRaiz() {
        return raiz;
    }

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
        return equilibrar(nodo);
    }

    public void eliminar(int dato) {
        raiz = eliminarEn(raiz, dato);
    }

    private Nodo eliminarEn(Nodo nodo, int dato) {
        if (nodo == null) {
            return null;
        }
        if (dato < nodo.dato) {
            nodo.izquierdo = eliminarEn(nodo.izquierdo, dato);
            return equilibrar(nodo);
        }
        if (dato > nodo.dato) {
            nodo.derecho = eliminarEn(nodo.derecho, dato);
            return equilibrar(nodo);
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
        return equilibrar(nodo);
    }

    private Nodo minimo(Nodo nodo) {
        while (nodo.izquierdo != null) {
            nodo = nodo.izquierdo;
        }
        return nodo;
    }
}
