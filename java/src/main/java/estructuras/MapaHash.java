package estructuras;

/** Mapa con encadenamiento. La capacidad es fija para centrarse en claves y valores. */
public class MapaHash<K, V> {

    private static class Nodo<K, V> {
        final K clave;
        V valor;
        Nodo<K, V> siguiente;

        Nodo(K clave, V valor) {
            this.clave = clave;
            this.valor = valor;
        }
    }

    private final Nodo<K, V>[] casillas;
    private int tamano;

    @SuppressWarnings("unchecked")
    public MapaHash(int capacidad) {
        casillas = (Nodo<K, V>[]) new Nodo[capacidad];
    }

    private int indice(K clave) {
        return Math.floorMod(clave.hashCode(), casillas.length);
    }

    /** Si la clave ya estaba, reemplaza su valor. */
    public void put(K clave, V valor) {
        int i = indice(clave);
        Nodo<K, V> actual = casillas[i];
        while (actual != null && !actual.clave.equals(clave)) {
            actual = actual.siguiente;
        }
        if (actual != null) {
            actual.valor = valor;
            return;
        }
        Nodo<K, V> nuevo = new Nodo<>(clave, valor);
        nuevo.siguiente = casillas[i];
        casillas[i] = nuevo;
        tamano++;
    }

    /** Valor de la clave, o null si no está. */
    public V get(K clave) {
        Nodo<K, V> actual = casillas[indice(clave)];
        while (actual != null && !actual.clave.equals(clave)) {
            actual = actual.siguiente;
        }
        if (actual == null) {
            return null;
        }
        return actual.valor;
    }

    public V getOrDefault(K clave, V otro) {
        V valor = get(clave);
        if (valor == null) {
            return otro;
        }
        return valor;
    }

    public int size() {
        return tamano;
    }
}
