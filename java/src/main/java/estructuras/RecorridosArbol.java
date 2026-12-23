package estructuras;

import estructuras.ArbolBinario.Nodo;
import java.util.ArrayDeque;
import java.util.List;
import java.util.Queue;

/** Cuatro formas de visitar todos los nodos. Cada una cuesta O(n). */
public class RecorridosArbol {

    public static <T> void preorden(Nodo<T> nodo, List<T> salida) {
        if (nodo != null) {
            salida.add(nodo.dato);
            preorden(nodo.izquierdo, salida);
            preorden(nodo.derecho, salida);
        }
    }

    public static <T> void inorden(Nodo<T> nodo, List<T> salida) {
        if (nodo != null) {
            inorden(nodo.izquierdo, salida);
            salida.add(nodo.dato);
            inorden(nodo.derecho, salida);
        }
    }

    public static <T> void postorden(Nodo<T> nodo, List<T> salida) {
        if (nodo != null) {
            postorden(nodo.izquierdo, salida);
            postorden(nodo.derecho, salida);
            salida.add(nodo.dato);
        }
    }

    public static <T> void porNiveles(Nodo<T> raiz, List<T> salida) {
        Queue<Nodo<T>> cola = new ArrayDeque<>();
        if (raiz != null) {
            cola.add(raiz);
        }
        while (!cola.isEmpty()) {
            Nodo<T> nodo = cola.poll();
            salida.add(nodo.dato);
            if (nodo.izquierdo != null) {
                cola.add(nodo.izquierdo);
            }
            if (nodo.derecho != null) {
                cola.add(nodo.derecho);
            }
        }
    }
}
