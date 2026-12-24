package estructuras;

import java.util.Collections;
import java.util.PriorityQueue;

/** Mediana de datos que siguen llegando: un montículo para cada mitad. */
public class Mediana {

    private final PriorityQueue<Integer> menores = new PriorityQueue<>(Collections.reverseOrder());
    private final PriorityQueue<Integer> mayores = new PriorityQueue<>();

    /** O(log n). `menores` queda con el mismo número de datos o con uno más. */
    public void agregar(int dato) {
        menores.add(dato);
        mayores.add(menores.poll());
        if (mayores.size() > menores.size()) {
            menores.add(mayores.poll());
        }
    }

    /** O(1). Debe haber al menos un dato. */
    public double mediana() {
        if (menores.size() > mayores.size()) {
            return menores.peek();
        }
        return (menores.peek() + mayores.peek()) / 2.0;
    }
}
