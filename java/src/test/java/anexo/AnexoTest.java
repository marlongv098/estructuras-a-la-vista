package anexo;

import static org.junit.jupiter.api.Assertions.*;

import java.util.*;
import org.junit.jupiter.api.Test;

class AnexoTest {
    private static final Set<Integer> A = Set.of(1, 2, 3, 7, 9, 11);
    private static final Set<Integer> B = Set.of(3, 4, 6, 7, 11);

    @Test void implicacionYDeMorgan() {
        for (boolean p : new boolean[] {true, false}) {
            for (boolean q : new boolean[] {true, false}) {
                assertEquals(!(p && !q), Logica.implica(p, q));
                assertEquals(Logica.implica(p, q), Logica.implica(!q, !p));
            }
            for (int t = -2; t < 3; t++) assertEquals(Logica.sigueOriginal(p, t), Logica.sigueSimple(p, t));
        }
    }

    @Test void operacionesSinCambiarLosOriginales() {
        Set<Integer> a = new HashSet<>(A);
        assertEquals(Set.of(1, 2, 3, 4, 6, 7, 9, 11), ConjuntosJava.union(a, B));
        assertEquals(Set.of(3, 7, 11), ConjuntosJava.interseccion(a, B));
        assertEquals(Set.of(1, 2, 9), ConjuntosJava.diferencia(a, B));
        assertEquals(Set.of(1, 2, 9, 4, 6), EjerciciosSet.diferenciaSimetrica(a, B));
        assertEquals(A, a);
    }

    @Test void loQueImprimeElPrimerEjercicio() {
        Set<String> materias = new TreeSet<>();
        assertTrue(materias.add("Cálculo"));
        assertTrue(materias.add("Álgebra"));
        assertFalse(materias.add("Cálculo"));
        assertFalse(materias.remove("Física"));
        assertEquals(2, materias.size());
        // TreeSet compara códigos Unicode: la Á va después de la C.
        assertEquals("[Cálculo, Álgebra]", materias.toString());
    }

    @Test void ordenDeCadaImplementacion() {
        List<String> datos = List.of("Pera", "Mango", "Uva", "Pera", "Fresa", "Coco");
        assertEquals("[Pera, Mango, Uva, Fresa, Coco]", new LinkedHashSet<>(datos).toString());
        assertEquals("[Coco, Fresa, Mango, Pera, Uva]", new TreeSet<>(datos).toString());
        // La figura del anexo imita este recorrido. Depende de la implementación, no del contrato de Set.
        assertEquals("[Pera, Uva, Kiwi, Mora, Mango, Fresa, Coco, Lulo]", enHash("Pera", "Mango", "Uva", "Fresa", "Coco", "Lulo", "Mora", "Kiwi").toString());
    }

    private static Set<String> enHash(String... datos) {
        Set<String> s = new HashSet<>();
        s.addAll(List.of(datos));
        return s;
    }

    @Test void palabras() {
        Set<String> unicas = EjerciciosSet.palabrasUnicas("Un buen programador es un programador que piensa el código antes de escribirlo");
        assertEquals(11, unicas.size());
        assertTrue(unicas.remove("un"));
        assertTrue(unicas.remove("que"));
        assertEquals(9, unicas.size());
    }

    @Test void ejerciciosDeSet() {
        assertTrue(EjerciciosSet.sonDisjuntos(Set.of(1, 2), Set.of(3)));
        assertFalse(EjerciciosSet.sonDisjuntos(A, B));
        assertEquals("[ABC123, KLM456]", EjerciciosSet.repetidas(List.of("KLM456", "ABC123", "KLM456", "XYZ789", "ABC123", "KLM456")).toString());
        assertEquals(List.of("Sol", "Luna", "Mar"), EjerciciosSet.sinRepetir(List.of("Sol", "Luna", "Sol", "Mar", "Luna")));
        TreeSet<Integer> salidas = new TreeSet<>(Set.of(360, 390, 435, 480));
        assertEquals(435, EjerciciosSet.siguienteBus(salidas, 400));
        assertEquals(390, EjerciciosSet.siguienteBus(salidas, 390));
        assertNull(EjerciciosSet.siguienteBus(salidas, 500));
        Set<Integer> n = new HashSet<>(Set.of(-3, -1, 0, 4));
        EjerciciosSet.quitarNegativos(n);
        assertEquals(Set.of(0, 4), n);
    }

    @Test void borrarDentroDelForEachFalla() {
        Set<Integer> n = new HashSet<>(Set.of(-3, -1, 0, 4));
        assertThrows(ConcurrentModificationException.class, () -> { for (Integer x : n) if (x < 0) n.remove(x); });
    }

    static class LibroSinEquals {
        final String codigo;
        LibroSinEquals(String codigo) { this.codigo = codigo; }
    }
    record Libro(String codigo) { }

    @Test void igualdadDeObjetos() {
        Set<LibroSinEquals> s = new HashSet<>();
        s.add(new LibroSinEquals("QA76"));
        s.add(new LibroSinEquals("QA76"));
        assertEquals(2, s.size());
        Set<Libro> r = new HashSet<>();
        r.add(new Libro("QA76"));
        r.add(new Libro("QA76"));
        assertEquals(1, r.size());
    }

    @Test void productoYPotencia() {
        assertEquals(6, EjerciciosSet.producto(Set.of("a", "b", "c"), Set.of(0, 1)).size());
        assertTrue(EjerciciosSet.producto(Set.of("a"), Set.of()).isEmpty());
        assertEquals(Set.of(Set.of(), Set.of(1), Set.of(2), Set.of(1, 2)), EjerciciosSet.potencia(Set.of(1, 2)));
        for (int n = 0; n < 8; n++) {
            Set<Integer> s = new HashSet<>();
            for (int i = 0; i < n; i++) s.add(i);
            assertEquals(1 << n, EjerciciosSet.potencia(s).size());
        }
    }

    @Test void funciones() {
        Map<Integer, Integer> h = new HashMap<>();
        for (int k : new int[] {15, 22, 30, 12}) h.put(k, FuncionesJava.posicion(k, 7));
        assertEquals(Map.of(15, 1, 22, 1, 30, 2, 12, 5), h);
        assertFalse(FuncionesJava.esInyectiva(h));
        assertTrue(FuncionesJava.esInyectiva(Map.of("a", 4, "b", 2)));
        assertTrue(FuncionesJava.esSobreyectiva(Map.of("a", 3, "b", 2, "c", 1, "d", 3), Set.of(1, 2, 3)));
        assertFalse(FuncionesJava.esSobreyectiva(h, Set.of(0, 1, 2, 3, 4, 5, 6)));
        assertEquals(-3, -10 % 7);
        assertEquals(4, FuncionesJava.posicion(-10, 7));
    }

    private static long llamadas(int n) { return n < 2 ? 1 : 1 + llamadas(n - 1) + llamadas(n - 2); }

    @Test void conteos() {
        assertArrayEquals(new int[][] {{11, 22}}, Complejidad.sumaMatrices(new int[][] {{1, 2}}, new int[][] {{10, 20}}));
        for (int n = 0; n < 25; n++) {
            assertEquals(Complejidad.fibIterativo(n), Complejidad.fibRecursivo(n));
            assertEquals(2 * Complejidad.fibIterativo(n + 1) - 1, llamadas(n));
        }
        assertEquals(15, llamadas(5));
        assertEquals(331160281L, 2 * Complejidad.fibIterativo(41) - 1);
        assertEquals(6, Complejidad.suma(new int[] {1, 2, 3}));
        assertEquals(12, Complejidad.dosCiclos(5, 7));
        assertEquals(45, Complejidad.parejas(new int[10]));
        for (int n = 2; n < 200; n++) {
            assertEquals((n - n / 2 + 1) * (31 - Integer.numberOfLeadingZeros(n)), Complejidad.duplicando(n));
            assertEquals(n - 1, Complejidad.sinReiniciar(n));
        }
        assertEquals(List.of(2, 3, 5, 7, 11, 13), Complejidad.primosHasta(13));
        int[] d = {1, 2, 3};
        assertArrayEquals(new int[] {3, 2, 1}, Complejidad.invertirCopia(d));
        Complejidad.invertirEnSitio(d);
        assertArrayEquals(new int[] {3, 2, 1}, d);
    }
}
