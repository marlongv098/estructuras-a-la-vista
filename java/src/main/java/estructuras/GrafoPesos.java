package estructuras;

import java.util.ArrayList;
import java.util.List;

/** Listas de adyacencia que guardan el peso de cada arista. */
public class GrafoPesos {

    private final List<List<Arista>> listas = new ArrayList<>();
    private final List<Arista> aristas = new ArrayList<>();
    private final boolean dirigido;

    public GrafoPesos(int vertices, boolean dirigido) {
        this.dirigido = dirigido;
        for (int v = 0; v < vertices; v++) {
            listas.add(new ArrayList<>());
        }
    }

    public int vertices() {
        return listas.size();
    }

    public void agregarArista(int a, int b, int peso) {
        Arista x = new Arista(a, b, peso);
        aristas.add(x);
        listas.get(a).add(x);
        if (!dirigido) {
            listas.get(b).add(new Arista(b, a, peso));
        }
    }

    /** Aristas que salen de v. */
    public List<Arista> vecinos(int v) {
        return listas.get(v);
    }

    /** Cada arista una sola vez, aunque el grafo no sea dirigido. */
    public List<Arista> aristas() {
        return aristas;
    }
}
