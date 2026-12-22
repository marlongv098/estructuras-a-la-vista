package estructuras;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.HashSet;
import java.util.Random;
import java.util.Set;
import org.junit.jupiter.api.Test;

class TablasHashTest {

    @Test
    void laTablaSimpleRechazaUnaColision() {
        TablaSimple tabla = new TablaSimple(7);
        assertTrue(tabla.agregar(15));
        assertTrue(tabla.agregar(15));
        assertFalse(tabla.agregar(36));
        assertTrue(tabla.agregar(-5));
        assertTrue(tabla.contiene(-5));
        assertFalse(tabla.contiene(36));
        assertEquals(2, tabla.size());
        assertTrue(tabla.quitar(15));
        assertTrue(tabla.agregar(36));
        assertFalse(tabla.quitar(15));
    }

    @Test
    void encadenamientoQuitaInicioMedioYFinal() {
        for (int sale : new int[] {15, 36, 8}) {
            TablaEncadenada tabla = new TablaEncadenada(7);
            for (int c : new int[] {15, 36, 8, 24}) {
                assertTrue(tabla.agregar(c));
            }
            assertFalse(tabla.agregar(36));
            assertTrue(tabla.quitar(sale));
            assertFalse(tabla.quitar(sale));
            for (int c : new int[] {15, 36, 8, 24}) {
                assertEquals(c != sale, tabla.contiene(c));
            }
            assertEquals(3, tabla.size());
        }
    }

    @Test
    void elSondeoEncuentraDespuesDeBorrar() {
        TablaSondeo tabla = new TablaSondeo(7);
        for (int c : new int[] {15, 24, 36, 8}) {
            assertTrue(tabla.agregar(c));
        }
        assertTrue(tabla.quitar(36));
        assertTrue(tabla.contiene(8));
        assertFalse(tabla.agregar(8));
        assertTrue(tabla.agregar(1));
        for (int c : new int[] {40, 53, 6}) {
            assertTrue(tabla.agregar(c));
        }
        assertEquals(7, tabla.size());
        assertFalse(tabla.agregar(99));
        assertFalse(tabla.contiene(99));
    }

    @Test
    void crecerConservaTodosLosCodigos() {
        TablaCreciente tabla = new TablaCreciente(7);
        for (int c : new int[] {15, 36, 24, 40, 8}) {
            tabla.agregar(c);
        }
        assertEquals(7, tabla.capacidad());
        tabla.agregar(53);
        assertEquals(14, tabla.capacidad());
        for (int c = 100; c < 1100; c++) {
            assertTrue(tabla.agregar(c));
        }
        assertEquals(1006, tabla.size());
        for (int c : new int[] {15, 36, 24, 40, 8, 53, 100, 1099}) {
            assertTrue(tabla.contiene(c));
        }
        assertFalse(tabla.contiene(9));
    }

    @Test
    void seComportanComoHashSetConOperacionesAlAzar() {
        Random azar = new Random(7);
        TablaEncadenada cadena = new TablaEncadenada(7);
        TablaSondeo sondeo = new TablaSondeo(31);
        Set<Integer> esperado = new HashSet<>();
        for (int k = 0; k < 5000; k++) {
            int c = azar.nextInt(30);
            if (azar.nextBoolean()) {
                boolean nuevo = esperado.add(c);
                assertEquals(nuevo, cadena.agregar(c));
                assertEquals(nuevo, sondeo.agregar(c));
            } else {
                boolean estaba = esperado.remove(c);
                assertEquals(estaba, cadena.quitar(c));
                assertEquals(estaba, sondeo.quitar(c));
            }
            assertEquals(esperado.size(), cadena.size());
            assertEquals(esperado.size(), sondeo.size());
        }
    }

    @Test
    void mapaReemplazaYCuenta() {
        MapaHash<String, Integer> mapa = new MapaHash<>(3);
        for (String s : "a b c d a b a".split(" ")) {
            mapa.put(s, mapa.getOrDefault(s, 0) + 1);
        }
        assertEquals(4, mapa.size());
        assertEquals(3, mapa.get("a"));
        assertEquals(1, mapa.get("d"));
        assertNull(mapa.get("z"));
    }

    @Test
    void conjuntoSinRepetidos() {
        ConjuntoHash<Integer> conjunto = new ConjuntoHash<>(7);
        assertTrue(conjunto.add(24));
        assertFalse(conjunto.add(24));
        assertTrue(conjunto.contains(24));
        assertFalse(conjunto.contains(3));
        assertEquals(1, conjunto.size());
    }
}
