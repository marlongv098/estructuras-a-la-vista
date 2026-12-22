package estructuras;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import org.junit.jupiter.api.Test;

class ListaDobleTest {

    private final ListaDoble<String> lista = new ListaDoble<>();

    /** Revisa la lista en los dos sentidos: así falla si queda mal una sola referencia. */
    private void comprobar(String... esperado) {
        List<String> ida = List.of(esperado);
        List<String> vuelta = new ArrayList<>(ida);
        Collections.reverse(vuelta);
        assertEquals(ida, lista.recorrido());
        assertEquals(vuelta, lista.recorridoInverso());
        assertEquals(ida.size(), lista.size());
    }

    @Test
    void agregaPorLosDosExtremos() {
        comprobar();
        lista.addFirst("Parque");
        comprobar("Parque");
        lista.addFirst("Terminal");
        lista.addLast("Museo");
        comprobar("Terminal", "Parque", "Museo");
    }

    @Test
    void quitaMedioExtremosYElUnico() {
        for (String d : new String[] {"A", "B", "C", "D"}) {
            lista.addLast(d);
        }
        assertTrue(lista.remove("B"));
        comprobar("A", "C", "D");
        assertTrue(lista.remove("A"));
        comprobar("C", "D");
        assertTrue(lista.remove("D"));
        comprobar("C");
        assertFalse(lista.remove("Z"));
        assertTrue(lista.remove("C"));
        comprobar();
        lista.addLast("E");
        comprobar("E");
    }
}
