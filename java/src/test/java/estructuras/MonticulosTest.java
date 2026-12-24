package estructuras;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.PriorityQueue;
import java.util.Random;
import org.junit.jupiter.api.Test;

class MonticulosTest {

    private final Random azar = new Random(5);

    private int[] datos(int n) {
        return azar.ints(n, 0, 60).toArray();
    }

    @Test
    void construirDejaCadaPadreSobreSusHijos() {
        int[] ejemplo = {20, 50, 30, 80, 40, 70, 60};
        MonticuloBinario.construir(ejemplo);
        assertArrayEquals(new int[] {80, 50, 70, 20, 40, 30, 60}, ejemplo);
        for (int n = 0; n < 200; n++) {
            int[] d = datos(n);
            int[] antes = d.clone();
            MonticuloBinario.construir(d);
            for (int i = 1; i < n; i++) {
                assertTrue(d[(i - 1) / 2] >= d[i]);
            }
            Arrays.sort(antes);
            Arrays.sort(d);
            assertArrayEquals(antes, d);
        }
    }

    @Test
    void heapsortOrdena() {
        for (int n = 0; n < 200; n++) {
            int[] d = datos(n);
            int[] esperado = d.clone();
            Arrays.sort(esperado);
            Heapsort.ordenar(d);
            assertArrayEquals(esperado, d);
        }
    }

    @Test
    void colaDePrioridadSacaSiempreElMayor() {
        ColaPrioridad cola = new ColaPrioridad();
        PriorityQueue<Integer> esperado = new PriorityQueue<>(Collections.reverseOrder());
        assertThrows(NoSuchElementException.class, cola::sacar);
        for (int k = 0; k < 20_000; k++) {
            if (esperado.isEmpty() || azar.nextInt(5) < 3) {
                int d = azar.nextInt(100);
                cola.agregar(d);
                esperado.add(d);
            } else {
                assertEquals(esperado.poll(), cola.sacar());
            }
            assertEquals(esperado.size(), cola.size());
            if (!esperado.isEmpty()) {
                assertEquals(esperado.peek(), cola.verPrimero());
            }
        }
    }

    @Test
    void mayoresGuardaLosKMasAltos() {
        for (int n = 5; n < 100; n++) {
            int[] d = datos(n);
            int[] mejores = ProblemasMonticulo.mayores(d, 5).stream().mapToInt(x -> x).sorted().toArray();
            Arrays.sort(d);
            assertArrayEquals(Arrays.copyOfRange(d, n - 5, n), mejores);
        }
    }

    @Test
    void unirDejaTodoOrdenado() {
        assertEquals(List.of(12, 18, 25, 33, 40, 52, 64, 71, 90),
            ProblemasMonticulo.unir(new int[][] {{12, 40, 71}, {18, 25, 90}, {33, 52, 64}}));
        for (int k = 1; k < 30; k++) {
            int[][] listas = new int[k][];
            for (int i = 0; i < k; i++) {
                listas[i] = datos(1 + azar.nextInt(10));
                Arrays.sort(listas[i]);
            }
            int[] todos = Arrays.stream(listas).flatMapToInt(Arrays::stream).sorted().toArray();
            assertArrayEquals(todos, ProblemasMonticulo.unir(listas).stream().mapToInt(x -> x).toArray());
        }
    }

    @Test
    void medianaCoincideConOrdenar() {
        Mediana m = new Mediana();
        int[] d = datos(300);
        for (int n = 1; n <= d.length; n++) {
            m.agregar(d[n - 1]);
            int[] o = Arrays.copyOf(d, n);
            Arrays.sort(o);
            assertEquals((o[(n - 1) / 2] + o[n / 2]) / 2.0, m.mediana());
        }
    }
}
