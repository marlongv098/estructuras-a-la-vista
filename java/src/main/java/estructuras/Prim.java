package estructuras;

import java.util.ArrayList;
import java.util.List;
import java.util.PriorityQueue;

/** Árbol de expansión mínima que crece desde un vértice. Grafo no dirigido y conexo. */
public class Prim {

    private final boolean[] visitado;
    private final PriorityQueue<Arista> cola = new PriorityQueue<>();
    private final List<Arista> arbol = new ArrayList<>();
    private int total = 0;

    public Prim(int vertices) {
        visitado = new boolean[vertices];
    }

    /** O(E log V). */
    public void construir(GrafoPesos grafo, int origen) {
        visitar(grafo, origen);
        while (!cola.isEmpty()) {
            Arista x = cola.poll();
            int w = x.hacia();
            if (!visitado[w]) {
                arbol.add(x);
                total = total + x.peso();
                visitar(grafo, w);
            }
        }
    }

    private void visitar(GrafoPesos grafo, int v) {
        visitado[v] = true;
        for (Arista x : grafo.vecinos(v)) {
            if (!visitado[x.hacia()]) {
                cola.add(x);
            }
        }
    }

    public List<Arista> arbol() {
        return arbol;
    }

    public int total() {
        return total;
    }
}
