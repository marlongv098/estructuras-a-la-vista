package estructuras;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Random;
import java.util.TreeSet;
import org.junit.jupiter.api.Test;

class ArbolesBusquedaTest {

    /** Forma del árbol: dato(izquierdo,derecho), con «·» donde falta un hijo. */
    private static String forma(ArbolBusqueda.Nodo n) {
        if (n == null) {
            return "·";
        }
        return n.izquierdo == null && n.derecho == null ? "" + n.dato : n.dato + "(" + forma(n.izquierdo) + "," + forma(n.derecho) + ")";
    }

    private static String forma(RotacionesAVL.Nodo n) {
        if (n == null) {
            return "·";
        }
        return n.izquierdo == null && n.derecho == null ? "" + n.dato : n.dato + "(" + forma(n.izquierdo) + "," + forma(n.derecho) + ")";
    }

    private static ArbolBusqueda abb(int... datos) {
        ArbolBusqueda a = new ArbolBusqueda();
        for (int d : datos) {
            a.agregar(d);
        }
        return a;
    }

    private static ArbolAVL avl(int... datos) {
        ArbolAVL a = new ArbolAVL();
        for (int d : datos) {
            a.agregar(d);
        }
        return a;
    }

    /** Revisa orden, alturas guardadas y factores. Devuelve la altura real. */
    private static int revisar(RotacionesAVL.Nodo n, int min, int max) {
        if (n == null) {
            return -1;
        }
        assertTrue(min < n.dato && n.dato < max);
        int i = revisar(n.izquierdo, min, n.dato);
        int d = revisar(n.derecho, n.dato, max);
        assertTrue(Math.abs(i - d) <= 1);
        assertEquals(1 + Math.max(i, d), n.altura);
        return n.altura;
    }

    @Test
    void abbEliminaLosTresCasos() {
        ArbolBusqueda a = abb(50, 30, 70, 20, 40, 60, 80, 45);
        assertEquals("50(30(20,40(·,45)),70(60,80))", forma(a.getRaiz()));
        a.eliminar(20);
        assertEquals("50(30(·,40(·,45)),70(60,80))", forma(a.getRaiz()));
        a.eliminar(30);
        assertEquals("50(40(·,45),70(60,80))", forma(a.getRaiz()));
        a.eliminar(50);
        assertEquals("60(40(·,45),70(·,80))", forma(a.getRaiz()));
        a.eliminar(99);
        a.agregar(60);
        assertEquals("60(40(·,45),70(·,80))", forma(a.getRaiz()));
    }

    @Test
    void abbSeVuelveUnaFila() {
        assertEquals("10(·,20(·,30(·,40)))", forma(abb(10, 20, 30, 40).getRaiz()));
    }

    @Test
    void lasCuatroRotacionesLleganAlMismoArbol() {
        assertEquals("20(10,30)", forma(avl(30, 20, 10).getRaiz()));
        assertEquals("20(10,30)", forma(avl(10, 20, 30).getRaiz()));
        assertEquals("20(10,30)", forma(avl(30, 10, 20).getRaiz()));
        assertEquals("20(10,30)", forma(avl(10, 30, 20).getRaiz()));
    }

    @Test
    void avlEliminaYSeEquilibra() {
        ArbolAVL a = avl(60, 50, 70, 30, 40);
        assertEquals("60(40(30,50),70)", forma(a.getRaiz()));
        a.eliminar(70);
        assertEquals("40(30,60(50,·))", forma(a.getRaiz()));
    }

    @Test
    void losDosSeComportanComoUnTreeSet() {
        Random azar = new Random(4);
        ArbolBusqueda b = new ArbolBusqueda();
        ArbolAVL v = new ArbolAVL();
        TreeSet<Integer> esperado = new TreeSet<>();
        for (int i = 0; i < 20000; i++) {
            int x = azar.nextInt(200);
            if (azar.nextBoolean()) {
                b.agregar(x);
                v.agregar(x);
                esperado.add(x);
            } else {
                b.eliminar(x);
                v.eliminar(x);
                esperado.remove(x);
            }
            int y = azar.nextInt(200);
            assertEquals(esperado.contains(y), b.buscar(y));
            assertEquals(esperado.contains(y), v.buscar(y));
            revisar(v.getRaiz(), Integer.MIN_VALUE, Integer.MAX_VALUE);
        }
    }

    @Test
    void enOrdenElAvlSigueBajo() {
        ArbolAVL a = new ArbolAVL();
        for (int i = 1; i <= 1023; i++) {
            a.agregar(i);
        }
        assertEquals(9, a.getRaiz().altura);
        assertTrue(a.buscar(1023));
        assertFalse(a.buscar(0));
    }
}
