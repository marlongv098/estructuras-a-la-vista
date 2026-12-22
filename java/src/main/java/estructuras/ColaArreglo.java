package estructuras;

import java.util.NoSuchElementException;

/** Cola de capacidad fija en un arreglo circular: después de la última casilla sigue la 0. */
public class ColaArreglo<T> implements Cola<T> {

    private final T[] elementos;
    private int frente;
    private int tamano;

    @SuppressWarnings("unchecked")
    public ColaArreglo(int capacidad) {
        elementos = (T[]) new Object[capacidad];
        frente = 0;
        tamano = 0;
    }

    @Override
    public void enqueue(T elemento) {
        if (tamano == elementos.length) {
            throw new IllegalStateException("Cola llena");
        }
        int libre = (frente + tamano) % elementos.length;
        elementos[libre] = elemento;
        tamano++;
    }

    @Override
    public T dequeue() {
        T primero = peek();
        elementos[frente] = null;
        frente = (frente + 1) % elementos.length;
        tamano--;
        return primero;
    }

    @Override
    public T peek() {
        if (isEmpty()) {
            throw new NoSuchElementException("Cola vacía");
        }
        return elementos[frente];
    }

    @Override
    public boolean isEmpty() {
        return tamano == 0;
    }

    @Override
    public int size() {
        return tamano;
    }
}
