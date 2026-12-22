package estructuras;

/** Tabla hash mínima: una casilla por código y sin manejo de colisiones. */
public class TablaSimple {

    private final Integer[] casillas;
    private int tamano;

    public TablaSimple(int capacidad) {
        casillas = new Integer[capacidad];
    }

    private int indice(int codigo) {
        return Math.floorMod(codigo, casillas.length);
    }

    /** Indica si el código quedó guardado. Devuelve false si otro ocupa su casilla. O(1). */
    public boolean agregar(int codigo) {
        int i = indice(codigo);
        if (casillas[i] == null) {
            casillas[i] = codigo;
            tamano++;
        }
        return casillas[i] == codigo;
    }

    /** O(1): solo mira una casilla. */
    public boolean contiene(int codigo) {
        int i = indice(codigo);
        return casillas[i] != null && casillas[i] == codigo;
    }

    /** O(1). */
    public boolean quitar(int codigo) {
        if (!contiene(codigo)) {
            return false;
        }
        int i = indice(codigo);
        casillas[i] = null;
        tamano--;
        return true;
    }

    public int size() {
        return tamano;
    }
}
