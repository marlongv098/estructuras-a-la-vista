package estructuras;

/** Problemas clásicos sobre los nodos de una lista simple, en una pasada y sin memoria extra. */
public class PropiedadesLista {

    static class Nodo<T> {
        T dato;
        Nodo<T> siguiente;

        Nodo(T dato) {
            this.dato = dato;
        }
    }

    /** Nodo del medio; con cantidad par, el segundo de los dos. O(n). */
    public static <T> Nodo<T> medio(Nodo<T> cabeza) {
        Nodo<T> lento = cabeza;
        Nodo<T> rapido = cabeza;
        while (rapido != null && rapido.siguiente != null) {
            lento = lento.siguiente;
            rapido = rapido.siguiente.siguiente;
        }
        return lento;
    }

    /** Indica si al avanzar se vuelve a un nodo ya visitado. O(n). */
    public static <T> boolean tieneCiclo(Nodo<T> cabeza) {
        Nodo<T> lento = cabeza;
        Nodo<T> rapido = cabeza;
        while (rapido != null && rapido.siguiente != null) {
            lento = lento.siguiente;
            rapido = rapido.siguiente.siguiente;
            if (lento == rapido) {
                return true;
            }
        }
        return false;
    }

    /** Une dos listas ordenadas reutilizando sus nodos. O(n + m). */
    public static Nodo<Integer> unir(Nodo<Integer> a, Nodo<Integer> b) {
        Nodo<Integer> guia = new Nodo<>(0);
        Nodo<Integer> fin = guia;
        while (a != null && b != null) {
            if (a.dato <= b.dato) {
                fin.siguiente = a;
                a = a.siguiente;
            } else {
                fin.siguiente = b;
                b = b.siguiente;
            }
            fin = fin.siguiente;
        }
        if (a != null) {
            fin.siguiente = a;
        } else {
            fin.siguiente = b;
        }
        return guia.siguiente;
    }
}
