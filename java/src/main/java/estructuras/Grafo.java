package estructuras;

import java.util.List;

/** Grafo cuyos vértices se numeran desde 0. */
public interface Grafo {

    int vertices();

    void agregarArista(int a, int b);

    boolean hayArista(int a, int b);

    List<Integer> vecinos(int v);
}
