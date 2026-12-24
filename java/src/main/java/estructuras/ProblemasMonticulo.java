package estructuras;

import java.util.ArrayList;
import java.util.List;
import java.util.PriorityQueue;

/** Problemas que se resuelven teniendo siempre a mano el menor. PriorityQueue es un montículo de mínimos. */
public class ProblemasMonticulo {

    /** Los k datos mayores. O(n log k), con k + 1 datos guardados como mucho. */
    public static PriorityQueue<Integer> mayores(int[] datos, int k) {
        PriorityQueue<Integer> mejores = new PriorityQueue<>();
        for (int dato : datos) {
            mejores.add(dato);
            if (mejores.size() > k) {
                mejores.poll();
            }
        }
        return mejores;
    }

    /** Une k listas ordenadas y no vacías, con n datos en total. O(n log k). */
    public static List<Integer> unir(int[][] listas) {
        PriorityQueue<Frente> frentes = new PriorityQueue<>();
        for (int i = 0; i < listas.length; i++) {
            frentes.add(new Frente(listas[i][0], i, 0));
        }
        List<Integer> salida = new ArrayList<>();
        while (!frentes.isEmpty()) {
            Frente menor = frentes.poll();
            salida.add(menor.dato);
            int sigue = menor.posicion + 1;
            if (sigue < listas[menor.lista].length) {
                frentes.add(new Frente(listas[menor.lista][sigue], menor.lista, sigue));
            }
        }
        return salida;
    }

    /** Un dato, con la lista y la posición de donde salió. */
    static class Frente implements Comparable<Frente> {
        int dato;
        int lista;
        int posicion;

        Frente(int dato, int lista, int posicion) {
            this.dato = dato;
            this.lista = lista;
            this.posicion = posicion;
        }

        @Override
        public int compareTo(Frente otro) {
            return Integer.compare(dato, otro.dato);
        }
    }
}
