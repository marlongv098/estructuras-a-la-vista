package estructuras;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.NoSuchElementException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class PilaArregloTest {

    private Pila<String> pila;

    @BeforeEach
    void crear() {
        pila = new PilaArreglo<>(4);
    }

    @Test
    void empiezaVacia() {
        assertTrue(pila.isEmpty());
        assertEquals(0, pila.size());
    }

    @Test
    void saleEnOrdenInverso() {
        pila.push("Pared");
        pila.push("Techo");
        pila.push("Puerta");
        assertEquals("Puerta", pila.pop());
        assertEquals("Techo", pila.pop());
        assertEquals("Pared", pila.pop());
        assertTrue(pila.isEmpty());
    }

    @Test
    void peekNoSaca() {
        pila.push("Pared");
        assertEquals("Pared", pila.peek());
        assertEquals(1, pila.size());
    }

    @Test
    void pushEnPilaLlenaFallaYNoCambiaNada() {
        for (String parte : new String[] {"Pared", "Techo", "Puerta", "Sol"}) {
            pila.push(parte);
        }
        assertThrows(IllegalStateException.class, () -> pila.push("Árbol"));
        assertEquals(4, pila.size());
        assertEquals("Sol", pila.peek());
    }

    @Test
    void popYPeekEnPilaVaciaFallan() {
        assertThrows(NoSuchElementException.class, () -> pila.pop());
        assertThrows(NoSuchElementException.class, () -> pila.peek());
        assertEquals(0, pila.size());
    }

    /** Respuesta de la primera pregunta de la lección. */
    @Test
    void preguntaUno() {
        pila.push("A");
        pila.push("B");
        pila.push("C");
        pila.pop();
        pila.push("D");
        pila.pop();
        assertEquals("B", pila.pop());
    }
}
