package anexo;

import java.util.HashSet;
import java.util.Map;
import java.util.Set;

/** A.3: un Map es una función con dominio finito: cada clave tiene un solo valor. */
public class FuncionesJava {
    public static <A, B> boolean esInyectiva(Map<A, B> f) {
        return new HashSet<>(f.values()).size() == f.size();
    }

    public static <A, B> boolean esSobreyectiva(Map<A, B> f, Set<B> codominio) {
        return new HashSet<>(f.values()).equals(codominio);
    }

    public static int posicion(int clave, int casillas) {
        return Math.floorMod(clave, casillas);
    }
}
