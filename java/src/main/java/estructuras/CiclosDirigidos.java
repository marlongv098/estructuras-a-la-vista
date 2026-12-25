package estructuras;

/** Busca ciclos en un grafo dirigido. O(V + E). */
public class CiclosDirigidos {

    private static final int SIN_VISITAR = 0;
    private static final int EN_CURSO = 1;
    private static final int TERMINADO = 2;

    private final int[] estado;

    public CiclosDirigidos(int vertices) {
        estado = new int[vertices];
    }

    public boolean hayCiclo(Grafo grafo) {
        for (int v = 0; v < grafo.vertices(); v++) {
            if (estado[v] == SIN_VISITAR) {
                boolean hay = buscar(grafo, v);
                if (hay) {
                    return true;
                }
            }
        }
        return false;
    }

    private boolean buscar(Grafo grafo, int v) {
        estado[v] = EN_CURSO;
        for (int w : grafo.vecinos(v)) {
            if (estado[w] == EN_CURSO) {
                return true;
            }
            if (estado[w] == SIN_VISITAR) {
                boolean hay = buscar(grafo, w);
                if (hay) {
                    return true;
                }
            }
        }
        estado[v] = TERMINADO;
        return false;
    }
}
