package estructuras;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayDeque;
import java.util.NoSuchElementException;
import java.util.Queue;
import java.util.Random;
import org.junit.jupiter.api.Test;

class ColaArregloTest {

    @Test
    void salenEnOrdenDeLlegada() {
        Cola<String> cola = new ColaArreglo<>(3);
        cola.enqueue("Café");
        cola.enqueue("Té");
        assertEquals("Café", cola.peek());
        assertEquals(2, cola.size());
        assertEquals("Café", cola.dequeue());
        assertEquals("Té", cola.dequeue());
        assertTrue(cola.isEmpty());
    }

    @Test
    void usaLasCasillasQueQuedaronLibresAlComienzo() {
        Cola<Integer> cola = new ColaArreglo<>(3);
        for (int i = 1; i <= 3; i++) {
            cola.enqueue(i);
        }
        assertEquals(1, cola.dequeue());
        cola.enqueue(4);
        for (int i = 2; i <= 4; i++) {
            assertEquals(i, cola.dequeue());
        }
    }

    @Test
    void losLimitesLanzanExcepcionSinCambiarLaCola() {
        Cola<String> cola = new ColaArreglo<>(1);
        assertThrows(NoSuchElementException.class, cola::dequeue);
        assertThrows(NoSuchElementException.class, cola::peek);
        cola.enqueue("Café");
        assertThrows(IllegalStateException.class, () -> cola.enqueue("Té"));
        assertEquals("Café", cola.dequeue());
    }

    @Test
    void seComportaComoArrayDequeConOperacionesAlAzar() {
        Random azar = new Random(7);
        Cola<Integer> cola = new ColaArreglo<>(6);
        Queue<Integer> esperada = new ArrayDeque<>();
        for (int k = 0; k < 5000; k++) {
            if (esperada.size() < 6 && (esperada.isEmpty() || azar.nextBoolean())) {
                cola.enqueue(k);
                esperada.add(k);
            } else {
                assertEquals(esperada.remove(), cola.dequeue());
            }
            assertEquals(esperada.size(), cola.size());
            assertEquals(esperada.isEmpty(), cola.isEmpty());
        }
    }
}
