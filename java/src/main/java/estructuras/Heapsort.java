package estructuras;

import static estructuras.MonticuloBinario.cambiar;
import static estructuras.MonticuloBinario.construir;
import static estructuras.MonticuloBinario.hundir;

/** Ordena de menor a mayor en el mismo arreglo. O(n log n) en el peor caso, O(1) de memoria. */
public class Heapsort {

    public static void ordenar(int[] datos) {
        construir(datos);
        for (int fin = datos.length - 1; fin > 0; fin--) {
            cambiar(datos, 0, fin);
            hundir(datos, fin, 0);
        }
    }
}
