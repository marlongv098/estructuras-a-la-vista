package estructuras;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;

/** Recorrido en profundidad: avanza mientras pueda y después regresa. O(V + E). */
public class DFS {

    private final boolean[] visitado;
    private final List<Integer> orden = new ArrayList<>();

    public DFS(int vertices) {
        visitado = new boolean[vertices];
    }

    public void recorrer(Grafo grafo, int v) {
        visitado[v] = true;
        orden.add(v);
        for (int w : grafo.vecinos(v)) {
            if (!visitado[w]) {
                recorrer(grafo, w);
            }
        }
    }

    public void conPila(Grafo grafo, int origen) {
        Deque<Integer> pila = new ArrayDeque<>();
        pila.push(origen);
        while (!pila.isEmpty()) {
            int v = pila.pop();
            if (!visitado[v]) {
                visitado[v] = true;
                orden.add(v);
                for (int w : grafo.vecinos(v)) {
                    if (!visitado[w]) {
                        pila.push(w);
                    }
                }
            }
        }
    }

    public List<Integer> orden() {
        return orden;
    }
}
