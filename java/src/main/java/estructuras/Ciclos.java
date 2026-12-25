package estructuras;

/** Busca ciclos en un grafo no dirigido, sin aristas repetidas. O(V + E). */
public class Ciclos {

    private final boolean[] visitado;

    public Ciclos(int vertices) {
        visitado = new boolean[vertices];
    }

    public boolean hayCiclo(Grafo grafo) {
        for (int v = 0; v < grafo.vertices(); v++) {
            if (!visitado[v]) {
                boolean hay = buscar(grafo, v, -1);
                if (hay) {
                    return true;
                }
            }
        }
        return false;
    }

    private boolean buscar(Grafo grafo, int v, int anterior) {
        visitado[v] = true;
        for (int w : grafo.vecinos(v)) {
            if (visitado[w] && w != anterior) {
                return true;
            }
            if (!visitado[w]) {
                boolean hay = buscar(grafo, w, v);
                if (hay) {
                    return true;
                }
            }
        }
        return false;
    }
}
