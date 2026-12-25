package estructuras;

import java.util.ArrayList;
import java.util.List;

/** Matriz de adyacencia. Ocupa O(V²), haya pocas aristas o muchas. */
public class GrafoMatriz implements Grafo {

    private final int[][] matriz;
    private final boolean dirigido;

    public GrafoMatriz(int vertices, boolean dirigido) {
        this.matriz = new int[vertices][vertices];
        this.dirigido = dirigido;
    }

    public int vertices() {
        return matriz.length;
    }

    /** O(1). */
    public void agregarArista(int a, int b) {
        matriz[a][b] = 1;
        if (!dirigido) {
            matriz[b][a] = 1;
        }
    }

    /** O(1). */
    public boolean hayArista(int a, int b) {
        return matriz[a][b] == 1;
    }

    /** O(V): revisa toda la fila. */
    public List<Integer> vecinos(int v) {
        List<Integer> vecinos = new ArrayList<>();
        for (int w = 0; w < matriz.length; w++) {
            if (matriz[v][w] == 1) {
                vecinos.add(w);
            }
        }
        return vecinos;
    }
}
