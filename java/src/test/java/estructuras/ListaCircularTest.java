package estructuras;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class ListaCircularTest {

    private static ListaCircular<String> de(String... datos) {
        ListaCircular<String> lista = new ListaCircular<>();
        for (String d : datos) {
            lista.addLast(d);
        }
        return lista;
    }

    @Test
    void conservaElOrdenDeLlegada() {
        assertEquals(List.of("A", "B", "C"), de("A", "B", "C").ronda());
        assertEquals(List.of(), de().ronda());
    }

    @Test
    void pasarTurnoDaLaVuelta() {
        ListaCircular<String> lista = de("A", "B", "C");
        assertEquals("A", lista.pasarTurno());
        assertEquals(List.of("B", "C", "A"), lista.ronda());
        lista.pasarTurno();
        lista.pasarTurno();
        assertEquals("A", lista.pasarTurno());
        assertNull(de().pasarTurno());
    }

    @Test
    void quitaPrimeroMedioUltimoYUnico() {
        ListaCircular<String> lista = de("A", "B", "C", "D");
        assertTrue(lista.remove("B"));
        assertEquals(List.of("A", "C", "D"), lista.ronda());
        assertTrue(lista.remove("D"));
        assertEquals(List.of("A", "C"), lista.ronda());
        assertTrue(lista.remove("A"));
        assertEquals(List.of("C"), lista.ronda());
        assertTrue(lista.remove("C"));
        assertEquals(0, lista.size());
        lista.addLast("E");
        assertEquals(List.of("E"), lista.ronda());
    }

    @Test
    void quitarLoQueNoEstaNoCambiaNada() {
        ListaCircular<String> lista = de("A", "B");
        assertFalse(lista.remove("Z"));
        assertFalse(de().remove("Z"));
        assertEquals(List.of("A", "B"), lista.ronda());
    }

    @Test
    void eliminarCadaTercerJugador() {
        ListaCircular<String> mesa = de("Rojo", "Azul", "Verde", "Ámbar", "Lila");
        List<String> salen = new ArrayList<>();
        while (mesa.size() > 1) {
            mesa.pasarTurno();
            mesa.pasarTurno();
            String sale = mesa.ronda().get(0);
            mesa.remove(sale);
            salen.add(sale);
        }
        assertEquals(List.of("Verde", "Rojo", "Lila", "Azul"), salen);
        assertEquals(List.of("Ámbar"), mesa.ronda());
    }
}
