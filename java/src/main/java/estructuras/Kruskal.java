package estructuras;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** Árbol de expansión mínima. Si el grafo no es conexo, da uno por componente. */
public class Kruskal {

    private final List<Arista> arbol = new ArrayList<>();
    private int total = 0;

    /** O(E log E): lo que cuesta ordenar. */
    public void construir(GrafoPesos grafo) {
        UnionFind partes = new UnionFind(grafo.vertices());
        List<Arista> aristas = new ArrayList<>(grafo.aristas());
        Collections.sort(aristas);
        for (Arista x : aristas) {
            boolean unio = partes.unir(x.desde(), x.hacia());
            if (unio) {
                arbol.add(x);
                total = total + x.peso();
            }
        }
    }

    public List<Arista> arbol() {
        return arbol;
    }

    public int total() {
        return total;
    }
}
