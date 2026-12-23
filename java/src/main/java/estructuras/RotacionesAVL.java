package estructuras;

/** Lo que mantiene bajo a un árbol AVL: alturas, factor de equilibrio y rotaciones. Todo cuesta O(1). */
public class RotacionesAVL {

    static class Nodo {
        int dato;
        int altura;
        Nodo izquierdo;
        Nodo derecho;

        Nodo(int dato) {
            this.dato = dato;
        }
    }

    public static int altura(Nodo nodo) {
        if (nodo == null) {
            return -1;
        }
        return nodo.altura;
    }

    public static void actualizar(Nodo nodo) {
        nodo.altura = 1 + Math.max(altura(nodo.izquierdo), altura(nodo.derecho));
    }

    /** Altura izquierda menos altura derecha. En un AVL vale -1, 0 o 1. */
    public static int factor(Nodo nodo) {
        return altura(nodo.izquierdo) - altura(nodo.derecho);
    }

    /** Sube el hijo izquierdo. Devuelve la nueva raíz de este subárbol. */
    public static Nodo rotarDerecha(Nodo nodo) {
        Nodo sube = nodo.izquierdo;
        nodo.izquierdo = sube.derecho;
        sube.derecho = nodo;
        actualizar(nodo);
        actualizar(sube);
        return sube;
    }

    /** Sube el hijo derecho. Devuelve la nueva raíz de este subárbol. */
    public static Nodo rotarIzquierda(Nodo nodo) {
        Nodo sube = nodo.derecho;
        nodo.derecho = sube.izquierdo;
        sube.izquierdo = nodo;
        actualizar(nodo);
        actualizar(sube);
        return sube;
    }

    /** Corrige un nodo cuyos dos lados ya están en orden. Devuelve quién queda en su lugar. */
    public static Nodo equilibrar(Nodo nodo) {
        actualizar(nodo);
        int factor = factor(nodo);
        if (factor > 1) {
            if (factor(nodo.izquierdo) < 0) {
                nodo.izquierdo = rotarIzquierda(nodo.izquierdo);
            }
            return rotarDerecha(nodo);
        }
        if (factor < -1) {
            if (factor(nodo.derecho) > 0) {
                nodo.derecho = rotarDerecha(nodo.derecho);
            }
            return rotarIzquierda(nodo);
        }
        return nodo;
    }
}
