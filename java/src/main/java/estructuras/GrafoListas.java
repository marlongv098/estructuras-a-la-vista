package estructuras;

import java.util.ArrayList;
import java.util.List;

/** Listas de adyacencia. Ocupan O(V + E). No revisa si la arista ya existía. */
public class GrafoListas implements Grafo {

    private final List<List<Integer>> listas = new ArrayList<>();
    private final boolean dirigido;

    public GrafoListas(int vertices, boolean dirigido) {
        this.dirigido = dirigido;
        for (int v = 0; v < vertices; v++) {
            listas.add(new ArrayList<>());
        }
    }

    public int vertices() {
        return listas.size();
    }

    /** O(1) amortizado. */
    public void agregarArista(int a, int b) {
        listas.get(a).add(b);
        if (!dirigido) {
            listas.get(b).add(a);
        }
    }

    /** O(grado de a). */
    public boolean hayArista(int a, int b) {
        return listas.get(a).contains(b);
    }

    /** O(1): la lista ya existe. Recorrerla cuesta O(grado de v). */
    public List<Integer> vecinos(int v) {
        return listas.get(v);
    }
}
