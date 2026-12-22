package estructuras;

/** Pila: el último elemento que entra es el primero que sale (LIFO). */
public interface Pila<T> {

    /** Pone un elemento en el tope. O(1). */
    void push(T elemento);

    /** Saca y devuelve el elemento del tope. O(1). */
    T pop();

    /** Devuelve el elemento del tope sin sacarlo. O(1). */
    T peek();

    /** Indica si no hay elementos. O(1). */
    boolean isEmpty();

    /** Cantidad de elementos. O(1). */
    int size();
}
