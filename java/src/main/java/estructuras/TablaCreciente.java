package estructuras;

/** Tabla con encadenamiento que duplica su capacidad cuando la carga pasa de 0,75. */
public class TablaCreciente {

    private static class Nodo {
        int codigo;
        Nodo siguiente;

        Nodo(int codigo) {
            this.codigo = codigo;
        }
    }

    private Nodo[] casillas;
    private int tamano;

    public TablaCreciente(int capacidad) {
        casillas = new Nodo[capacidad];
    }

    private int indice(int codigo) {
        return Math.floorMod(codigo, casillas.length);
    }

    /** Agrega al inicio de la cadena. O(1) amortizado. */
    public boolean agregar(int codigo) {
        if (contiene(codigo)) {
            return false;
        }
        if (tamano + 1 > 0.75 * casillas.length) {
            redimensionar();
        }
        int i = indice(codigo);
        Nodo nuevo = new Nodo(codigo);
        nuevo.siguiente = casillas[i];
        casillas[i] = nuevo;
        tamano++;
        return true;
    }

    /** Pasa cada nodo a su casilla en una tabla del doble, sin crear nodos. O(n). */
    private void redimensionar() {
        Nodo[] viejas = casillas;
        casillas = new Nodo[viejas.length * 2];
        for (int i = 0; i < viejas.length; i++) {
            Nodo actual = viejas[i];
            while (actual != null) {
                Nodo proximo = actual.siguiente;
                int j = indice(actual.codigo);
                actual.siguiente = casillas[j];
                casillas[j] = actual;
                actual = proximo;
            }
        }
    }

    public boolean contiene(int codigo) {
        Nodo actual = casillas[indice(codigo)];
        while (actual != null && actual.codigo != codigo) {
            actual = actual.siguiente;
        }
        return actual != null;
    }

    public int capacidad() {
        return casillas.length;
    }

    public int size() {
        return tamano;
    }
}
