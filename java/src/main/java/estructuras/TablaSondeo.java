package estructuras;

/** Colisiones por sondeo lineal. Los códigos son positivos: -1 marca una casilla borrada. */
public class TablaSondeo {

    private static final int BORRADA = -1;

    private final Integer[] casillas;
    private int tamano;

    public TablaSondeo(int capacidad) {
        casillas = new Integer[capacidad];
    }

    private int indice(int codigo) {
        return Math.floorMod(codigo, casillas.length);
    }

    /** Guarda el código en la primera casilla disponible desde la suya. */
    public boolean agregar(int codigo) {
        if (contiene(codigo) || tamano == casillas.length) {
            return false;
        }
        int i = indice(codigo);
        while (casillas[i] != null && casillas[i] != BORRADA) {
            i = (i + 1) % casillas.length;
        }
        casillas[i] = codigo;
        tamano++;
        return true;
    }

    public boolean contiene(int codigo) {
        return buscar(codigo) >= 0;
    }

    /** Casilla donde está el código, o -1. Se detiene en la primera casilla que nunca se usó. */
    private int buscar(int codigo) {
        int i = indice(codigo);
        int vistas = 0;
        while (casillas[i] != null && vistas < casillas.length) {
            if (casillas[i] == codigo) {
                return i;
            }
            i = (i + 1) % casillas.length;
            vistas++;
        }
        return -1;
    }

    public boolean quitar(int codigo) {
        int i = buscar(codigo);
        if (i < 0) {
            return false;
        }
        casillas[i] = BORRADA;
        tamano--;
        return true;
    }

    public int size() {
        return tamano;
    }
}
