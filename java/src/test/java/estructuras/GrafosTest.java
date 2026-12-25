package estructuras;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Random;
import org.junit.jupiter.api.Test;

class GrafosTest {

    private static final int LEJOS = 1000;
    private static final int[][] CAMPUS = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {2, 4}, {3, 5}, {4, 5}, {5, 6}};
    private static final int[][] UNA_VIA = {{0, 1}, {0, 2}, {1, 3}, {3, 2}, {2, 4}, {4, 5}, {5, 3}, {5, 6}};

    private final Random azar = new Random(6);

    private static Grafo llenar(Grafo grafo, int[][] aristas) {
        for (int[] a : aristas) {
            grafo.agregarArista(a[0], a[1]);
        }
        return grafo;
    }

    /** Un grafo al azar, sin lazos ni aristas repetidas, con las dos representaciones. */
    private Grafo[] alAzar(int n, double densidad, boolean dirigido) {
        Grafo[] g = {new GrafoMatriz(n, dirigido), new GrafoListas(n, dirigido)};
        for (int a = 0; a < n; a++) {
            for (int b = dirigido ? 0 : a + 1; b < n; b++) {
                if (a != b && azar.nextDouble() < densidad) {
                    g[0].agregarArista(a, b);
                    g[1].agregarArista(a, b);
                }
            }
        }
        return g;
    }

    /** Distancias entre todos los pares, calculadas de otra manera. */
    private static int[][] distancias(Grafo g) {
        int n = g.vertices();
        int[][] d = new int[n][n];
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                d[i][j] = i == j ? 0 : g.hayArista(i, j) ? 1 : LEJOS;
            }
        }
        for (int k = 0; k < n; k++) {
            for (int i = 0; i < n; i++) {
                for (int j = 0; j < n; j++) {
                    d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
                }
            }
        }
        return d;
    }

    @Test
    void lasDosRepresentacionesDicenLoMismo() {
        for (int k = 0; k < 200; k++) {
            boolean dirigido = k % 2 == 0;
            Grafo[] g = alAzar(1 + azar.nextInt(9), azar.nextDouble(), dirigido);
            assertEquals(g[0].vertices(), g[1].vertices());
            for (int a = 0; a < g[0].vertices(); a++) {
                assertEquals(new HashSet<>(g[0].vecinos(a)), new HashSet<>(g[1].vecinos(a)));
                for (int b = 0; b < g[0].vertices(); b++) {
                    assertEquals(g[0].hayArista(a, b), g[1].hayArista(a, b));
                    if (!dirigido) {
                        assertEquals(g[0].hayArista(a, b), g[0].hayArista(b, a));
                    }
                }
            }
        }
    }

    @Test
    void bfsDaElCaminoConMenosAristas() {
        for (int k = 0; k < 200; k++) {
            Grafo g = alAzar(1 + azar.nextInt(9), azar.nextDouble() / 2, k % 2 == 0)[k % 3 == 0 ? 0 : 1];
            int[][] d = distancias(g);
            BFS bfs = new BFS(g.vertices());
            for (int origen = 0; origen < g.vertices(); origen++) {
                bfs.recorrer(g, origen);
                for (int v = 0; v < g.vertices(); v++) {
                    List<Integer> camino = bfs.camino(v);
                    boolean llega = d[origen][v] < LEJOS;
                    assertEquals(llega ? d[origen][v] : -1, bfs.distancia(v));
                    assertEquals(llega ? d[origen][v] + 1 : 0, camino.size());
                    for (int i = 1; i < camino.size(); i++) {
                        assertTrue(g.hayArista(camino.get(i - 1), camino.get(i)));
                    }
                }
            }
        }
        BFS bfs = new BFS(7);
        bfs.recorrer(llenar(new GrafoListas(7, false), CAMPUS), 0);
        assertEquals(List.of(0, 1, 3, 5, 6), bfs.camino(6));
    }

    @Test
    void dfsVisitaTodoLoQueSeAlcanza() {
        for (int k = 0; k < 200; k++) {
            Grafo g = alAzar(1 + azar.nextInt(9), azar.nextDouble() / 2, k % 2 == 0)[1];
            int[][] d = distancias(g);
            DFS recursivo = new DFS(g.vertices());
            DFS conPila = new DFS(g.vertices());
            recursivo.recorrer(g, 0);
            conPila.conPila(g, 0);
            long alcanza = Arrays.stream(d[0]).filter(x -> x < LEJOS).count();
            for (DFS dfs : List.of(recursivo, conPila)) {
                assertEquals(alcanza, dfs.orden().size());
                assertEquals(alcanza, new HashSet<>(dfs.orden()).size());
                for (int v : dfs.orden()) {
                    assertTrue(d[0][v] < LEJOS);
                }
            }
        }
        Grafo campus = llenar(new GrafoListas(7, false), CAMPUS);
        DFS recursivo = new DFS(7);
        recursivo.recorrer(campus, 0);
        assertEquals(List.of(0, 1, 3, 2, 4, 5, 6), recursivo.orden());
        DFS conPila = new DFS(7);
        conPila.conPila(campus, 0);
        assertEquals(List.of(0, 2, 4, 5, 6, 3, 1), conPila.orden());
    }

    @Test
    void componentesSeparaLoQueNoSeAlcanza() {
        for (int k = 0; k < 200; k++) {
            Grafo g = alAzar(1 + azar.nextInt(9), azar.nextDouble() / 3, false)[1];
            int[][] d = distancias(g);
            Componentes c = new Componentes(g.vertices());
            c.contar(g);
            HashSet<List<Boolean>> grupos = new HashSet<>();
            for (int a = 0; a < g.vertices(); a++) {
                Boolean[] fila = new Boolean[g.vertices()];
                for (int b = 0; b < g.vertices(); b++) {
                    fila[b] = d[a][b] < LEJOS;
                    assertEquals(fila[b], c.conectados(a, b));
                }
                grupos.add(List.of(fila));
            }
            assertEquals(grupos.size(), c.cuantas());
        }
    }

    @Test
    void ciclosNoDirigidos() {
        for (int k = 0; k < 300; k++) {
            Grafo g = alAzar(1 + azar.nextInt(8), azar.nextDouble() / 2, false)[1];
            Componentes c = new Componentes(g.vertices());
            c.contar(g);
            int grados = 0;
            for (int v = 0; v < g.vertices(); v++) {
                grados += g.vecinos(v).size();
            }
            // Sin ciclos es un bosque: tiene V menos componentes aristas.
            assertEquals(grados / 2 > g.vertices() - c.cuantas(), new Ciclos(g.vertices()).hayCiclo(g));
        }
    }

    @Test
    void ciclosDirigidos() {
        for (int k = 0; k < 300; k++) {
            Grafo g = alAzar(1 + azar.nextInt(8), azar.nextDouble() / 2, true)[1];
            int[][] d = distancias(g);
            boolean esperado = false;
            for (int a = 0; a < g.vertices(); a++) {
                for (int b : g.vecinos(a)) {
                    esperado |= d[b][a] < LEJOS;
                }
            }
            assertEquals(esperado, new CiclosDirigidos(g.vertices()).hayCiclo(g));
        }
        assertTrue(new CiclosDirigidos(7).hayCiclo(llenar(new GrafoListas(7, true), UNA_VIA)));
        int[][] sinCiclo = UNA_VIA.clone();
        sinCiclo[6] = new int[] {3, 5};
        assertFalse(new CiclosDirigidos(7).hayCiclo(llenar(new GrafoListas(7, true), sinCiclo)));
    }
}
