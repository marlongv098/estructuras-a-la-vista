package estructuras;

import java.util.NoSuchElementException;

/** Pila de capacidad fija guardada en un arreglo. El fondo está en el índice 0. */
public class PilaArreglo<T> implements Pila<T> {

    private final T[] elementos;
    private int tamano;

    @SuppressWarnings("unchecked")
    public PilaArreglo(int capacidad) {
        elementos = (T[]) new Object[capacidad];
        tamano = 0;
    }

    @Override
    public void push(T elemento) {
        if (tamano == elementos.length) {
            throw new IllegalStateException("Pila llena");
        }
        elementos[tamano] = elemento;
        tamano++;
    }

    @Override
    public T pop() {
        T tope = peek();
        tamano--;
        elementos[tamano] = null;
        return tope;
    }

    @Override
    public T peek() {
        if (isEmpty()) {
            throw new NoSuchElementException("Pila vacía");
        }
        return elementos[tamano - 1];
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
