package anexo;

/** A.1: la implicación en Java, y una condición antes y después de aplicar De Morgan. */
public class Logica {
    public static boolean implica(boolean p, boolean q) {
        return !p || q;
    }

    public static boolean sigueOriginal(boolean vacia, int tope) {
        return !(vacia || tope < 0);
    }

    public static boolean sigueSimple(boolean vacia, int tope) {
        return !vacia && tope >= 0;
    }
}
