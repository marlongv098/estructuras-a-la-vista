package estructuras;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** Lista doblemente enlazada: cada nodo conoce al anterior y al siguiente. */
public class ListaDoble<T> {

    private static class Nodo<T> {
        T dato;
        Nodo<T> anterior;
        Nodo<T> siguiente;

        Nodo(T dato) {
            this.dato = dato;
        }
    }

    private Nodo<T> cabeza;
    private Nodo<T> cola;
    private int tamano;

    /** Agrega al inicio. O(1). */
    public void addFirst(T dato) {
        Nodo<T> nuevo = new Nodo<>(dato);
        nuevo.siguiente = cabeza;
        if (cabeza == null) {
            cola = nuevo;
        } else {
            cabeza.anterior = nuevo;
        }
        cabeza = nuevo;
        tamano++;
    }

    /** Agrega al final. O(1): la cola ya señala el último nodo. */
    public void addLast(T dato) {
        Nodo<T> nuevo = new Nodo<>(dato);
        nuevo.anterior = cola;
        if (cola == null) {
            cabeza = nuevo;
        } else {
            cola.siguiente = nuevo;
        }
        cola = nuevo;
        tamano++;
    }

    /** Quita la primera aparición del dato. O(n) por la búsqueda. */
    public boolean remove(T dato) {
        Nodo<T> actual = cabeza;
        while (actual != null && !Objects.equals(actual.dato, dato)) {
            actual = actual.siguiente;
        }
        if (actual == null) {
            return false;
        }
        desconectar(actual);
        return true;
    }

    /** Saca de la lista un nodo que ya se tiene. O(1). */
    private void desconectar(Nodo<T> nodo) {
        if (nodo.anterior == null) {
            cabeza = nodo.siguiente;
        } else {
            nodo.anterior.siguiente = nodo.siguiente;
        }
        if (nodo.siguiente == null) {
            cola = nodo.anterior;
        } else {
            nodo.siguiente.anterior = nodo.anterior;
        }
        tamano--;
    }

    /** Datos desde la cola hasta la cabeza. O(n). */
    public List<T> recorridoInverso() {
        List<T> datos = new ArrayList<>();
        for (Nodo<T> actual = cola; actual != null; actual = actual.anterior) {
            datos.add(actual.dato);
        }
        return datos;
    }

    /** Datos desde la cabeza hasta la cola. O(n). */
    public List<T> recorrido() {
        List<T> datos = new ArrayList<>();
        for (Nodo<T> actual = cabeza; actual != null; actual = actual.siguiente) {
            datos.add(actual.dato);
        }
        return datos;
    }

    public int size() {
        return tamano;
    }
}
