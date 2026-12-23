package estructuras;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import estructuras.ArbolBinario.Nodo;
import java.util.ArrayList;
import java.util.List;
import java.util.function.BiConsumer;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class ArbolBinarioTest {

    private ArbolBinario<String> llave;

    /** La llave que muestra el libro. */
    @BeforeEach
    void armarLlave() {
        llave = new ArbolBinario<>("Final");
        String[][] ramas = {
            {"Final", "Semi 1"}, {"Final", "Semi 2"}, {"Semi 1", "Lobos"}, {"Semi 1", "Cuartos"},
            {"Semi 2", "Osos"}, {"Semi 2", "Linces"}, {"Cuartos", "Pumas"}, {"Cuartos", "Zorros"},
        };
        for (String[] r : ramas) {
            assertTrue(llave.agregar(r[0], r[1]));
        }
    }

    private String visitar(BiConsumer<Nodo<String>, List<String>> recorrido) {
        List<String> salida = new ArrayList<>();
        recorrido.accept(llave.getRaiz(), salida);
        return String.join(",", salida);
    }

    private String cruce(String a, String b) {
        return AncestroComun.ancestro(llave.getRaiz(), a, b).dato;
    }

    @Test
    void cuentaYBusca() {
        assertEquals(9, llave.size());
        assertTrue(llave.contiene("Final"));
        assertTrue(llave.contiene("Zorros"));
        assertFalse(llave.contiene("Tigres"));
    }

    @Test
    void agregaSoloDondeHayLugar() {
        assertFalse(llave.agregar("Final", "Tigres"));
        assertFalse(llave.agregar("Tigres", "Pumas"));
        assertEquals(9, llave.size());
        ArbolBinario<String> otro = new ArbolBinario<>("Final");
        assertTrue(otro.agregar("Final", "Osos"));
        assertEquals("Osos", otro.getRaiz().izquierdo.dato);
        assertNull(otro.getRaiz().derecho);
    }

    @Test
    void recorreEnLosCuatroOrdenes() {
        assertEquals("Final,Semi 1,Lobos,Cuartos,Pumas,Zorros,Semi 2,Osos,Linces", visitar(RecorridosArbol::preorden));
        assertEquals("Lobos,Semi 1,Pumas,Cuartos,Zorros,Final,Osos,Semi 2,Linces", visitar(RecorridosArbol::inorden));
        assertEquals("Lobos,Pumas,Zorros,Cuartos,Semi 1,Osos,Linces,Semi 2,Final", visitar(RecorridosArbol::postorden));
        assertEquals("Final,Semi 1,Semi 2,Lobos,Cuartos,Osos,Linces,Pumas,Zorros", visitar(RecorridosArbol::porNiveles));
    }

    @Test
    void recorrerUnArbolVacioNoVisitaNada() {
        List<String> salida = new ArrayList<>();
        RecorridosArbol.preorden(null, salida);
        RecorridosArbol.inorden(null, salida);
        RecorridosArbol.postorden(null, salida);
        RecorridosArbol.porNiveles(null, salida);
        assertTrue(salida.isEmpty());
    }

    @Test
    void encuentraElAncestroComun() {
        assertEquals("Semi 1", cruce("Lobos", "Zorros"));
        assertEquals("Semi 1", cruce("Zorros", "Lobos"));
        assertEquals("Final", cruce("Pumas", "Osos"));
        assertEquals("Cuartos", cruce("Pumas", "Zorros"));
        assertEquals("Cuartos", cruce("Cuartos", "Zorros"));
        assertEquals("Osos", cruce("Osos", "Osos"));
    }

    @Test
    void mideAlturaYProfundidad() {
        Nodo<String> raiz = llave.getRaiz();
        assertEquals(-1, MedidasArbol.altura(null));
        assertEquals(3, MedidasArbol.altura(raiz));
        assertEquals(1, MedidasArbol.altura(raiz.derecho));
        assertEquals(0, MedidasArbol.altura(raiz.derecho.izquierdo));
        assertEquals(0, MedidasArbol.profundidad(raiz, "Final"));
        assertEquals(1, MedidasArbol.profundidad(raiz, "Semi 2"));
        assertEquals(3, MedidasArbol.profundidad(raiz, "Zorros"));
        assertEquals(-1, MedidasArbol.profundidad(raiz, "Tigres"));
    }
}
