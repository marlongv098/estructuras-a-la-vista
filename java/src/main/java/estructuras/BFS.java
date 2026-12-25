package estructuras;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Deque;
import java.util.List;
import java.util.Queue;

/** Recorrido en anchura: visita primero lo que está a menos aristas del origen. */
public class BFS {

    private final int[] distancia;
    private final int[] anterior;

    public BFS(int vertices) {
        distancia = new int[vertices];
        anterior = new int[vertices];
    }

    /** O(V + E) con listas de adyacencia. */
    public void recorrer(Grafo grafo, int origen) {
        Arrays.fill(distancia, -1);
        Arrays.fill(anterior, -1);
        Queue<Integer> cola = new ArrayDeque<>();
        distancia[origen] = 0;
        cola.add(origen);
        while (!cola.isEmpty()) {
            int v = cola.poll();
            for (int w : grafo.vecinos(v)) {
                if (distancia[w] == -1) {
                    distancia[w] = distancia[v] + 1;
                    anterior[w] = v;
                    cola.add(w);
                }
            }
        }
    }

    /** Camino con menos aristas desde el origen; vacío si no se puede llegar. */
    public List<Integer> camino(int destino) {
        Deque<Integer> camino = new ArrayDeque<>();
        if (distancia[destino] != -1) {
            int v = destino;
            while (v != -1) {
                camino.addFirst(v);
                v = anterior[v];
            }
        }
        return new ArrayList<>(camino);
    }

    public int distancia(int v) {
        return distancia[v];
    }
}
