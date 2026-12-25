package anexo;

import java.util.HashSet;
import java.util.Set;

/** A.2: las operaciones entre conjuntos con la interface Set. Ninguna cambia los conjuntos que recibe. */
public class ConjuntosJava {
    public static <T> Set<T> union(Set<T> a, Set<T> b) {
        Set<T> r = new HashSet<>(a);
        r.addAll(b);
        return r;
    }

    public static <T> Set<T> interseccion(Set<T> a, Set<T> b) {
        Set<T> r = new HashSet<>(a);
        r.retainAll(b);
        return r;
    }

    public static <T> Set<T> diferencia(Set<T> a, Set<T> b) {
        Set<T> r = new HashSet<>(a);
        r.removeAll(b);
        return r;
    }
}
