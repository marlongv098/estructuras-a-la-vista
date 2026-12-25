package estructuras;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Arrays;
import java.util.List;
import java.util.Random;
import org.junit.jupiter.api.Test;

class PesosTest {

    private static final long LEJOS = 1_000_000_000L;
    private static final int[][] CAMPUS = {
        {0, 1, 2}, {0, 2, 4}, {1, 3, 7}, {2, 3, 3}, {2, 4, 8}, {3, 5, 2}, {4, 5, 1}, {5, 6, 9}};

    private final Random azar = new Random(9);

    private static GrafoPesos campus() {
        GrafoPesos g = new GrafoPesos(7, false);
        for (int[] a : CAMPUS) {
            g.agregarArista(a[0], a[1], a[2]);
        }
        return g;
    }

    /** Sin lazos ni aristas repetidas; con `conexo`, siempre hay camino entre todos. */
    private GrafoPesos alAzar(int n, double densidad, boolean dirigido, boolean conexo) {
        GrafoPesos g = new GrafoPesos(n, dirigido);
        for (int a = 0; a < n; a++) {
            for (int b = dirigido ? 0 : a + 1; b < n; b++) {
                if (a != b && (conexo && b == a + 1 || azar.nextDouble() < densidad)) {
                    g.agregarArista(a, b, azar.nextInt(12));
                }
            }
        }
        return g;
    }

    /** Bellman-Ford: otra manera de hallar las distancias. */
    private static long[] distancias(GrafoPesos g, int origen) {
        long[] d = new long[g.vertices()];
        Arrays.fill(d, LEJOS);
        d[origen] = 0;
        for (int i = 0; i < g.vertices(); i++) {
            for (int v = 0; v < g.vertices(); v++) {
                for (Arista x : g.vecinos(v)) {
                    if (d[v] < LEJOS) {
                        d[x.hacia()] = Math.min(d[x.hacia()], d[v] + x.peso());
                    }
                }
            }
        }
        return d;
    }

    private static int medir(GrafoPesos g, List<Integer> camino) {
        int suma = 0;
        for (int i = 1; i < camino.size(); i++) {
            int w = camino.get(i);
            suma += g.vecinos(camino.get(i - 1)).stream().filter(x -> x.hacia() == w).findFirst().orElseThrow().peso();
        }
        return suma;
    }

    @Test
    void dijkstraYFloydDanLasMenoresDistancias() {
        for (int k = 0; k < 300; k++) {
            GrafoPesos g = alAzar(1 + azar.nextInt(9), azar.nextDouble() / 2, k % 2 == 0, false);
            Dijkstra dijkstra = new Dijkstra(g.vertices());
            FloydWarshall floyd = new FloydWarshall(g);
            floyd.calcular();
            for (int origen = 0; origen < g.vertices(); origen++) {
                long[] d = distancias(g, origen);
                dijkstra.calcular(g, origen);
                for (int v = 0; v < g.vertices(); v++) {
                    boolean llega = d[v] < LEJOS;
                    assertEquals(llega, floyd.seLlega(origen, v));
                    assertEquals(llega, dijkstra.distancia(v) < Integer.MAX_VALUE);
                    for (List<Integer> camino : List.of(dijkstra.camino(v), floyd.camino(origen, v))) {
                        assertEquals(llega, !camino.isEmpty());
                        if (llega) {
                            assertEquals(origen, camino.get(0));
                            assertEquals(v, camino.get(camino.size() - 1));
                            assertEquals(d[v], medir(g, camino));
                        }
                    }
                    if (llega) {
                        assertEquals(d[v], dijkstra.distancia(v));
                        assertEquals(d[v], floyd.distancia(origen, v));
                    }
                }
            }
        }
    }

    /** El menor total entre todos los subconjuntos de V - 1 aristas que conectan todo. */
    private static int menorTotal(GrafoPesos g) {
        List<Arista> aristas = g.aristas();
        int mejor = Integer.MAX_VALUE;
        for (int m = 0; m < 1 << aristas.size(); m++) {
            if (Integer.bitCount(m) != g.vertices() - 1) {
                continue;
            }
            Grafo elegidas = new GrafoListas(g.vertices(), false);
            int total = 0;
            for (int i = 0; i < aristas.size(); i++) {
                if ((m >> i & 1) == 1) {
                    elegidas.agregarArista(aristas.get(i).desde(), aristas.get(i).hacia());
                    total += aristas.get(i).peso();
                }
            }
            Componentes c = new Componentes(g.vertices());
            c.contar(elegidas);
            if (c.cuantas() == 1) {
                mejor = Math.min(mejor, total);
            }
        }
        return mejor;
    }

    @Test
    void primYKruskalDanUnArbolMinimo() {
        for (int k = 0; k < 150; k++) {
            GrafoPesos g = alAzar(2 + azar.nextInt(4), azar.nextDouble(), false, true);
            int esperado = menorTotal(g);
            Kruskal kruskal = new Kruskal();
            kruskal.construir(g);
            assertEquals(esperado, kruskal.total());
            assertEquals(g.vertices() - 1, kruskal.arbol().size());
            for (int origen = 0; origen < g.vertices(); origen++) {
                Prim prim = new Prim(g.vertices());
                prim.construir(g, origen);
                assertEquals(esperado, prim.total());
                assertEquals(g.vertices() - 1, prim.arbol().size());
            }
        }
    }

    @Test
    void unionFindReconoceLosGrupos() {
        for (int k = 0; k < 200; k++) {
            int n = 1 + azar.nextInt(10);
            UnionFind u = new UnionFind(n);
            int[] grupo = new int[n];
            Arrays.setAll(grupo, v -> v);
            for (int i = 0; i < 2 * n; i++) {
                int a = azar.nextInt(n);
                int b = azar.nextInt(n);
                int de = grupo[b];
                int por = grupo[a];
                assertEquals(de != por, u.unir(a, b));
                for (int v = 0; v < n; v++) {
                    grupo[v] = grupo[v] == de ? por : grupo[v];
                }
                for (int v = 0; v < n; v++) {
                    assertEquals(grupo[v] == grupo[a], u.raiz(v) == u.raiz(a));
                }
            }
        }
    }

    @Test
    void elCampusDelLibro() {
        Dijkstra d = new Dijkstra(7);
        d.calcular(campus(), 0);
        assertEquals(10, d.distancia(4));
        assertEquals(List.of(0, 2, 3, 5, 4), d.camino(4));
        Prim prim = new Prim(7);
        prim.construir(campus(), 0);
        Kruskal kruskal = new Kruskal();
        kruskal.construir(campus());
        assertEquals(21, prim.total());
        assertEquals(21, kruskal.total());
        GrafoPesos partido = new GrafoPesos(3, false);
        partido.agregarArista(0, 1, 5);
        FloydWarshall f = new FloydWarshall(partido);
        f.calcular();
        assertFalse(f.seLlega(0, 2));
        assertTrue(f.camino(0, 2).isEmpty());
        assertEquals(List.of(2), f.camino(2, 2));
    }

    /** Con un peso negativo Dijkstra puede equivocarse, y Floyd-Warshall no. */
    @Test
    void pesosNegativos() {
        GrafoPesos g = new GrafoPesos(4, true);
        g.agregarArista(0, 1, 2);
        g.agregarArista(0, 2, 5);
        g.agregarArista(2, 1, -4);
        g.agregarArista(1, 3, 1);
        FloydWarshall f = new FloydWarshall(g);
        f.calcular();
        assertEquals(2, f.distancia(0, 3));
        Dijkstra d = new Dijkstra(4);
        d.calcular(g, 0);
        assertEquals(3, d.distancia(3));
    }
}
