package estructuras;

/** Arista con peso. Al ordenarlas, primero va la de menor peso. */
public record Arista(int desde, int hacia, int peso) implements Comparable<Arista> {

    public int compareTo(Arista otra) {
        return Integer.compare(peso, otra.peso);
    }
}
