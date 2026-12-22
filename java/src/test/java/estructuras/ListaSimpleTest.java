package estructuras;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class ListaSimpleTest {

    private static ListaSimple<String> de(String... datos) {
        ListaSimple<String> lista = new ListaSimple<>();
        for (String d : datos) {
            lista.addLast(d);
        }
        return lista;
    }

    private static List<String> datos(ListaSimple<String> lista) {
        List<String> r = new ArrayList<>();
        for (int i = 0; i < lista.size(); i++) {
            r.add(lista.get(i));
        }
        return r;
    }

    @Test
    void agregaPorLosDosExtremos() {
        ListaSimple<String> lista = de("Terminal", "Parque", "Museo");
        lista.addFirst("Portal");
        lista.addLast("Estadio");
        assertEquals(List.of("Portal", "Terminal", "Parque", "Museo", "Estadio"), datos(lista));
    }

    @Test
    void quitaInicioMedioYFinal() {
        ListaSimple<String> lista = de("A", "B", "C", "D");
        assertTrue(lista.remove("B"));
        assertEquals(List.of("A", "C", "D"), datos(lista));
        assertTrue(lista.remove("A"));
        assertTrue(lista.remove("D"));
        assertEquals(List.of("C"), datos(lista));
        assertTrue(lista.remove("C"));
        assertEquals(0, lista.size());
        lista.addLast("E");
        assertEquals(List.of("E"), datos(lista));
    }

    @Test
    void quitarLoQueNoEstaNoCambiaNada() {
        ListaSimple<String> lista = de("A", "B");
        assertFalse(lista.remove("Z"));
        assertFalse(de().remove("Z"));
        assertEquals(List.of("A", "B"), datos(lista));
    }

    @Test
    void invierteCeroUnoYVarios() {
        for (String[] caso : new String[][] {{}, {"A"}, {"A", "B"}, {"A", "B", "C", "D"}}) {
            ListaSimple<String> lista = de(caso);
            List<String> esperado = new ArrayList<>(datos(lista));
            java.util.Collections.reverse(esperado);
            lista.invertir();
            assertEquals(esperado, datos(lista));
            lista.addLast("Z");
            assertEquals("Z", lista.get(caso.length));
        }
    }

    @Test
    void indiceFueraDeRangoFalla() {
        assertThrows(IndexOutOfBoundsException.class, () -> de("A").get(1));
        assertThrows(IndexOutOfBoundsException.class, () -> de("A").get(-1));
    }
}
