package estructuras;

/** Montículo de máximos sobre un arreglo: cada padre es mayor o igual que sus hijos. */
public class MonticuloBinario {

    /** O(n): las hojas ya son montículos de un solo dato. */
    public static void construir(int[] datos) {
        for (int i = datos.length / 2 - 1; i >= 0; i--) {
            hundir(datos, datos.length, i);
        }
    }

    /** Baja el dato de la casilla i dentro de las primeras n casillas. O(log n). */
    public static void hundir(int[] datos, int n, int i) {
        int hijo = 2 * i + 1;
        while (hijo < n) {
            if (hijo + 1 < n && datos[hijo + 1] > datos[hijo]) {
                hijo++;
            }
            if (datos[i] >= datos[hijo]) {
                return;
            }
            cambiar(datos, i, hijo);
            i = hijo;
            hijo = 2 * i + 1;
        }
    }

    public static void cambiar(int[] datos, int i, int j) {
        int temporal = datos[i];
        datos[i] = datos[j];
        datos[j] = temporal;
    }
}
