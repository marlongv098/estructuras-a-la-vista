package estructuras;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

/** Caminos de menor peso entre todos los pares. No admite ciclos de peso negativo. */
public class FloydWarshall {

    private static final int INFINITO = 1000000;

    private final int[][] distancia;
    private final int[][] siguiente;

    public FloydWarshall(GrafoPesos grafo) {
        int n = grafo.vertices();
        distancia = new int[n][n];
        siguiente = new int[n][n];
        for (int v = 0; v < n; v++) {
            Arrays.fill(distancia[v], INFINITO);
            Arrays.fill(siguiente[v], -1);
            distancia[v][v] = 0;
            siguiente[v][v] = v;
            for (Arista x : grafo.vecinos(v)) {
                distancia[v][x.hacia()] = x.peso();
                siguiente[v][x.hacia()] = x.hacia();
            }
        }
    }

    /** O(V³), sin importar cuántas aristas haya. */
    public void calcular() {
        int n = distancia.length;
        for (int k = 0; k < n; k++) {
            for (int i = 0; i < n; i++) {
                for (int j = 0; j < n; j++) {
                    int porK = distancia[i][k] + distancia[k][j];
                    if (porK < distancia[i][j]) {
                        distancia[i][j] = porK;
                        siguiente[i][j] = siguiente[i][k];
                    }
                }
            }
        }
    }

    /** Camino de menor peso; vacío si no se puede llegar. */
    public List<Integer> camino(int origen, int destino) {
        List<Integer> camino = new ArrayList<>();
        if (siguiente[origen][destino] != -1) {
            int v = origen;
            camino.add(v);
            while (v != destino) {
                v = siguiente[v][destino];
                camino.add(v);
            }
        }
        return camino;
    }

    public boolean seLlega(int origen, int destino) {
        return distancia[origen][destino] < INFINITO;
    }

    public int distancia(int origen, int destino) {
        return distancia[origen][destino];
    }
}
