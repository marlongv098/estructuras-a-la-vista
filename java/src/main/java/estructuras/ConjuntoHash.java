package estructuras;

/** Conjunto sin repetidos: por dentro es un mapa cuyo valor no importa. */
public class ConjuntoHash<T> {

    private final MapaHash<T, Boolean> mapa;

    public ConjuntoHash(int capacidad) {
        mapa = new MapaHash<>(capacidad);
    }

    /** Devuelve false si el dato ya estaba. */
    public boolean add(T dato) {
        if (contains(dato)) {
            return false;
        }
        mapa.put(dato, true);
        return true;
    }

    public boolean contains(T dato) {
        return mapa.get(dato) != null;
    }

    public int size() {
        return mapa.size();
    }
}
