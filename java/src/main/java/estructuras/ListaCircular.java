package estructuras;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

/** Lista circular simple: el último nodo apunta al primero y solo se guarda el último. */
public class ListaCircular<T> {

    private static class Nodo<T> {
        T dato;
        Nodo<T> siguiente;

        Nodo(T dato) {
            this.dato = dato;
        }
    }

    private Nodo<T> ultimo;
    private int tamano;

    /** Agrega al final de la ronda. O(1). */
    public void addLast(T dato) {
        Nodo<T> nuevo = new Nodo<>(dato);
        if (ultimo == null) {
            nuevo.siguiente = nuevo;
        } else {
            nuevo.siguiente = ultimo.siguiente;
            ultimo.siguiente = nuevo;
        }
        ultimo = nuevo;
        tamano++;
    }

    /** Pasa el turno: el primero de la ronda queda de último y se devuelve su dato. O(1). */
    public T pasarTurno() {
        if (ultimo == null) {
            return null;
        }
        ultimo = ultimo.siguiente;
        return ultimo.dato;
    }

    /** Quita la primera aparición del dato. O(n). */
    public boolean remove(T dato) {
        if (ultimo == null) {
            return false;
        }
        Nodo<T> anterior = ultimo;
        Nodo<T> actual = ultimo.siguiente;
        while (actual != ultimo && !Objects.equals(actual.dato, dato)) {
            anterior = actual;
            actual = actual.siguiente;
        }
        if (!Objects.equals(actual.dato, dato)) {
            return false;
        }
        if (actual == anterior) {
            ultimo = null;
        } else {
            anterior.siguiente = actual.siguiente;
            if (actual == ultimo) {
                ultimo = anterior;
            }
        }
        tamano--;
        return true;
    }

    /** Datos de una vuelta completa, desde el primero. O(n). */
    public List<T> ronda() {
        List<T> datos = new ArrayList<>();
        Nodo<T> actual = ultimo;
        for (int i = 0; i < tamano; i++) {
            actual = actual.siguiente;
            datos.add(actual.dato);
        }
        return datos;
    }

    public int size() {
        return tamano;
    }
}
