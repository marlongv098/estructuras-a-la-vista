package estructuras;

/** Colisiones por encadenamiento: cada casilla guarda una lista simple. */
public class TablaEncadenada {

    private static class Nodo {
        int codigo;
        Nodo siguiente;

        Nodo(int codigo) {
            this.codigo = codigo;
        }
    }

    private final Nodo[] casillas;
    private int tamano;

    public TablaEncadenada(int capacidad) {
        casillas = new Nodo[capacidad];
    }

    private int indice(int codigo) {
        return Math.floorMod(codigo, casillas.length);
    }

    /** Agrega al final de la cadena si el código no estaba. */
    public boolean agregar(int codigo) {
        int i = indice(codigo);
        if (casillas[i] == null) {
            casillas[i] = new Nodo(codigo);
            tamano++;
            return true;
        }
        Nodo actual = casillas[i];
        while (actual.codigo != codigo && actual.siguiente != null) {
            actual = actual.siguiente;
        }
        if (actual.codigo == codigo) {
            return false;
        }
        actual.siguiente = new Nodo(codigo);
        tamano++;
        return true;
    }

    /** Recorre solo la cadena de su casilla. */
    public boolean contiene(int codigo) {
        Nodo actual = casillas[indice(codigo)];
        while (actual != null && actual.codigo != codigo) {
            actual = actual.siguiente;
        }
        return actual != null;
    }

    public boolean quitar(int codigo) {
        int i = indice(codigo);
        Nodo anterior = null;
        Nodo actual = casillas[i];
        while (actual != null && actual.codigo != codigo) {
            anterior = actual;
            actual = actual.siguiente;
        }
        if (actual == null) {
            return false;
        }
        if (anterior == null) {
            casillas[i] = actual.siguiente;
        } else {
            anterior.siguiente = actual.siguiente;
        }
        tamano--;
        return true;
    }

    public int size() {
        return tamano;
    }
}
