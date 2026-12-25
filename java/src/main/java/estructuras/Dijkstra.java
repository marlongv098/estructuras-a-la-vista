package estructuras;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Deque;
import java.util.List;
import java.util.PriorityQueue;

/** Caminos de menor peso desde un origen. Los pesos no pueden ser negativos. */
public class Dijkstra {

    private static final int INFINITO = Integer.MAX_VALUE;

    private final int[] distancia;
    private final int[] anterior;
    private final boolean[] listo;

    private record Entrada(int vertice, int total) implements Comparable<Entrada> {
        public int compareTo(Entrada otra) {
            return Integer.compare(total, otra.total);
        }
    }

    public Dijkstra(int vertices) {
        distancia = new int[vertices];
        anterior = new int[vertices];
        listo = new boolean[vertices];
    }

    /** O((V + E) log V). */
    public void calcular(GrafoPesos grafo, int origen) {
        Arrays.fill(distancia, INFINITO);
        Arrays.fill(anterior, -1);
        Arrays.fill(listo, false);
        PriorityQueue<Entrada> cola = new PriorityQueue<>();
        distancia[origen] = 0;
        cola.add(new Entrada(origen, 0));
        while (!cola.isEmpty()) {
            int v = cola.poll().vertice();
            if (!listo[v]) {
                listo[v] = true;
                for (Arista x : grafo.vecinos(v)) {
                    int w = x.hacia();
                    int nueva = distancia[v] + x.peso();
                    if (nueva < distancia[w]) {
                        distancia[w] = nueva;
                        anterior[w] = v;
                        cola.add(new Entrada(w, nueva));
                    }
                }
            }
        }
    }

    /** Camino de menor peso desde el origen; vacío si no se puede llegar. */
    public List<Integer> camino(int destino) {
        Deque<Integer> camino = new ArrayDeque<>();
        if (distancia[destino] != INFINITO) {
            int v = destino;
            while (v != -1) {
                camino.addFirst(v);
                v = anterior[v];
            }
        }
        return new ArrayList<>(camino);
    }

    /** Integer.MAX_VALUE si no se puede llegar. */
    public int distancia(int v) {
        return distancia[v];
    }
}
