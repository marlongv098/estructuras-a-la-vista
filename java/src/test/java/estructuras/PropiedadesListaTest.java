package estructuras;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import estructuras.PropiedadesLista.Nodo;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class PropiedadesListaTest {

    private static Nodo<Integer> de(int... datos) {
        Nodo<Integer> cabeza = null;
        for (int i = datos.length - 1; i >= 0; i--) {
            Nodo<Integer> nodo = new Nodo<>(datos[i]);
            nodo.siguiente = cabeza;
            cabeza = nodo;
        }
        return cabeza;
    }

    private static List<Integer> datos(Nodo<Integer> cabeza) {
        List<Integer> r = new ArrayList<>();
        for (Nodo<Integer> n = cabeza; n != null; n = n.siguiente) {
            r.add(n.dato);
        }
        return r;
    }

    @Test
    void encuentraElMedio() {
        assertEquals(3, PropiedadesLista.medio(de(1, 2, 3, 4, 5)).dato);
        assertEquals(3, PropiedadesLista.medio(de(1, 2, 3, 4)).dato);
        assertEquals(1, PropiedadesLista.medio(de(1)).dato);
        assertNull(PropiedadesLista.medio(de()));
    }

    @Test
    void detectaCiclosDeCualquierTamano() {
        assertFalse(PropiedadesLista.tieneCiclo(de()));
        assertFalse(PropiedadesLista.tieneCiclo(de(1)));
        assertFalse(PropiedadesLista.tieneCiclo(de(1, 2, 3, 4)));
        for (int destino = 0; destino < 5; destino++) {
            Nodo<Integer> cabeza = de(0, 1, 2, 3, 4);
            Nodo<Integer> regreso = cabeza;
            for (int i = 0; i < destino; i++) {
                regreso = regreso.siguiente;
            }
            Nodo<Integer> ultimo = cabeza;
            while (ultimo.siguiente != null) {
                ultimo = ultimo.siguiente;
            }
            ultimo.siguiente = regreso;
            assertTrue(PropiedadesLista.tieneCiclo(cabeza));
        }
    }

    @Test
    void uneListasOrdenadas() {
        assertEquals(List.of(5, 10, 20, 25, 35, 40), datos(PropiedadesLista.unir(de(5, 20, 35), de(10, 25, 40))));
        assertEquals(List.of(1, 1, 2), datos(PropiedadesLista.unir(de(1), de(1, 2))));
        assertEquals(List.of(1), datos(PropiedadesLista.unir(de(), de(1))));
        assertEquals(List.of(), datos(PropiedadesLista.unir(de(), de())));
    }
}
