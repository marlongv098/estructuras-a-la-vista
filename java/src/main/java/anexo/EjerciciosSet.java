package anexo;

import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.TreeSet;

/** A.2: soluciones de los ejercicios de la interface Set. */
public class EjerciciosSet {
    public static Set<String> palabrasUnicas(String oracion) {
        Set<String> unicas = new HashSet<>();
        for (String palabra : oracion.toLowerCase().split(" ")) {
            unicas.add(palabra);
        }
        return unicas;
    }

    public static <T> Set<T> diferenciaSimetrica(Set<T> a, Set<T> b) {
        Set<T> r = new HashSet<>(a);
        r.addAll(b);
        Set<T> comunes = new HashSet<>(a);
        comunes.retainAll(b);
        r.removeAll(comunes);
        return r;
    }

    public static <T> boolean sonDisjuntos(Set<T> a, Set<T> b) {
        for (T x : a) {
            if (b.contains(x)) return false;
        }
        return true;
    }

    public static Set<String> repetidas(List<String> placas) {
        Set<String> vistas = new HashSet<>();
        Set<String> repetidas = new TreeSet<>();
        for (String placa : placas) {
            if (!vistas.add(placa)) repetidas.add(placa);
        }
        return repetidas;
    }

    public static List<String> sinRepetir(List<String> canciones) {
        return List.copyOf(new LinkedHashSet<>(canciones));
    }

    public static Integer siguienteBus(TreeSet<Integer> salidas, int ahora) {
        return salidas.ceiling(ahora);
    }

    public static void quitarNegativos(Set<Integer> numeros) {
        numeros.removeIf(x -> x < 0);
    }

    public record Par<A, B>(A primero, B segundo) { }

    public static <A, B> Set<Par<A, B>> producto(Set<A> a, Set<B> b) {
        Set<Par<A, B>> r = new HashSet<>();
        for (A x : a) {
            for (B y : b) {
                r.add(new Par<>(x, y));
            }
        }
        return r;
    }

    public static <T> Set<Set<T>> potencia(Set<T> s) {
        Set<Set<T>> r = new HashSet<>();
        r.add(Set.of());
        for (T x : s) {
            for (Set<T> parte : List.copyOf(r)) {
                Set<T> conX = new HashSet<>(parte);
                conX.add(x);
                r.add(conX);
            }
        }
        return r;
    }
}
