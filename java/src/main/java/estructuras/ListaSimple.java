package estructuras;

import java.util.Objects;

/** Lista simplemente enlazada: cada nodo conoce solo al siguiente. */
public class ListaSimple<T> {

    private static class Nodo<T> {
        T dato;
        Nodo<T> siguiente;

        Nodo(T dato) {
            this.dato = dato;
        }
    }

    private Nodo<T> cabeza;
    private int tamano;

    /** Agrega al inicio. O(1). */
    public void addFirst(T dato) {
        Nodo<T> nuevo = new Nodo<>(dato);
        nuevo.siguiente = cabeza;
        cabeza = nuevo;
        tamano++;
    }

    /** Agrega al final. O(n): hay que llegar al último nodo. */
    public void addLast(T dato) {
        if (cabeza == null) {
            addFirst(dato);
            return;
        }
        Nodo<T> actual = cabeza;
        while (actual.siguiente != null) {
            actual = actual.siguiente;
        }
        actual.siguiente = new Nodo<>(dato);
        tamano++;
    }

    /** Quita la primera aparición del dato. O(n). */
    public boolean remove(T dato) {
        Nodo<T> anterior = null;
        Nodo<T> actual = cabeza;
        while (actual != null && !Objects.equals(actual.dato, dato)) {
            anterior = actual;
            actual = actual.siguiente;
        }
        if (actual == null) {
            return false;
        }
        if (anterior == null) {
            cabeza = actual.siguiente;
        } else {
            anterior.siguiente = actual.siguiente;
        }
        tamano--;
        return true;
    }

    /** Devuelve el dato en la posición dada. O(n). */
    public T get(int indice) {
        Objects.checkIndex(indice, tamano);
        Nodo<T> actual = cabeza;
        for (int i = 0; i < indice; i++) {
            actual = actual.siguiente;
        }
        return actual.dato;
    }

    /** Invierte la lista cambiando las referencias, sin crear nodos. O(n) en tiempo, O(1) en memoria. */
    public void invertir() {
        Nodo<T> anterior = null;
        Nodo<T> actual = cabeza;
        while (actual != null) {
            Nodo<T> proximo = actual.siguiente;
            actual.siguiente = anterior;
            anterior = actual;
            actual = proximo;
        }
        cabeza = anterior;
    }

    public int size() {
        return tamano;
    }
}
