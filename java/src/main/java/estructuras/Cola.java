package estructuras;

/** Colección en la que el primero que entra es el primero que sale. */
public interface Cola<T> {

    /** Agrega un elemento al final. */
    void enqueue(T elemento);

    /** Quita y devuelve el elemento del frente. */
    T dequeue();

    /** Devuelve el elemento del frente sin quitarlo. */
    T peek();

    boolean isEmpty();

    int size();
}
