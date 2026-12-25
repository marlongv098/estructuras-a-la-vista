package anexo;

import java.util.LinkedList;

/** A.4: los fragmentos que se analizan en el anexo. */
public class Complejidad {
    public static int[][] sumaMatrices(int[][] a, int[][] b) {
        int m = a.length, n = a[0].length;
        int[][] c = new int[m][n];
        for (int i = 0; i < m; i++) {
            for (int j = 0; j < n; j++) {
                c[i][j] = a[i][j] + b[i][j];
            }
        }
        return c;
    }

    public static long fibRecursivo(int n) {
        if (n < 2) return n;
        return fibRecursivo(n - 1) + fibRecursivo(n - 2);
    }

    public static long fibIterativo(int n) {
        long actual = 0, siguiente = 1;
        for (int i = 0; i < n; i++) {
            long suma = actual + siguiente;
            actual = siguiente;
            siguiente = suma;
        }
        return actual;
    }

    public static int suma(int[] datos) {
        int suma = 0;
        for (int i = 0; i < datos.length; i++) {
            suma += datos[i];
        }
        return suma;
    }

    public static int dosCiclos(int n, int m) {
        int total = 0;
        for (int i = 0; i < n; i++) total++;
        for (int j = 0; j < m; j++) total++;
        return total;
    }

    public static int parejas(int[] datos) {
        int total = 0;
        for (int i = 0; i < datos.length; i++) {
            for (int j = datos.length - 1; j > i; j--) {
                total++;
            }
        }
        return total;
    }

    public static int duplicando(int n) {
        int total = 0;
        for (int i = n / 2; i <= n; i++) {
            for (int j = 2; j <= n; j = j * 2) {
                total++;
            }
        }
        return total;
    }

    public static int sinReiniciar(int n) {
        int total = 0;
        int j = 2;
        for (int i = n / 2; i <= n; i++) {
            while (j <= n) {
                total++;
                j++;
            }
        }
        return total;
    }

    public static LinkedList<Integer> primosHasta(int n) {
        boolean[] primo = new boolean[n + 1];
        for (int i = 2; i <= n; i++) primo[i] = true;
        for (int p = 2; p * p <= n; p++) {
            if (primo[p]) {
                for (int i = p * p; i <= n; i += p) primo[i] = false;
            }
        }
        LinkedList<Integer> lista = new LinkedList<>();
        for (int i = 2; i <= n; i++) {
            if (primo[i]) lista.add(i);
        }
        return lista;
    }

    public static void invertirEnSitio(int[] datos) {
        for (int i = 0, j = datos.length - 1; i < j; i++, j--) {
            int t = datos[i];
            datos[i] = datos[j];
            datos[j] = t;
        }
    }

    public static int[] invertirCopia(int[] datos) {
        int[] r = new int[datos.length];
        for (int i = 0; i < datos.length; i++) {
            r[i] = datos[datos.length - 1 - i];
        }
        return r;
    }
}
