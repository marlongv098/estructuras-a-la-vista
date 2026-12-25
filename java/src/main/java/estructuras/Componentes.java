package estructuras;

/** Componentes conexas de un grafo no dirigido, numeradas desde 1. */
public class Componentes {

    private final int[] componente;
    private int cuantas = 0;

    public Componentes(int vertices) {
        componente = new int[vertices];
    }

    /** O(V + E) en total, sin importar cuántas componentes haya. */
    public void contar(Grafo grafo) {
        for (int v = 0; v < grafo.vertices(); v++) {
            if (componente[v] == 0) {
                cuantas++;
                marcar(grafo, v);
            }
        }
    }

    private void marcar(Grafo grafo, int v) {
        componente[v] = cuantas;
        for (int w : grafo.vecinos(v)) {
            if (componente[w] == 0) {
                marcar(grafo, w);
            }
        }
    }

    /** O(1), después de contar. */
    public boolean conectados(int a, int b) {
        return componente[a] == componente[b];
    }

    public int cuantas() {
        return cuantas;
    }
}
