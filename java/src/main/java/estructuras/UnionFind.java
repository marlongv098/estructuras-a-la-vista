package estructuras;

/** Grupos que solo se unen. Cada grupo se reconoce por su raíz. */
public class UnionFind {

    private final int[] padre;
    private final int[] tamano;

    public UnionFind(int n) {
        padre = new int[n];
        tamano = new int[n];
        for (int v = 0; v < n; v++) {
            padre[v] = v;
            tamano[v] = 1;
        }
    }

    /** O(log n): el grupo menor siempre queda debajo del mayor. */
    public int raiz(int v) {
        while (padre[v] != v) {
            v = padre[v];
        }
        return v;
    }

    /** Une los grupos de a y b. Devuelve false si ya eran el mismo. */
    public boolean unir(int a, int b) {
        int mayor = raiz(a);
        int menor = raiz(b);
        if (mayor == menor) {
            return false;
        }
        if (tamano[mayor] < tamano[menor]) {
            int otra = mayor;
            mayor = menor;
            menor = otra;
        }
        padre[menor] = mayor;
        tamano[mayor] = tamano[mayor] + tamano[menor];
        return true;
    }
}
