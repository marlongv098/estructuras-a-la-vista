package estructuras;

import java.util.NoSuchElementException;

/** Cola de prioridad con un montículo de máximos: primero sale el puntaje más alto. */
public class ColaPrioridad {

    private int[] datos = new int[8];
    private int tamano = 0;

    /** O(1). */
    public int verPrimero() {
        if (tamano == 0) {
            throw new NoSuchElementException("Cola vacía");
        }
        return datos[0];
    }

    /** O(log n) amortizado. */
    public void agregar(int puntaje) {
        if (tamano == datos.length) {
            crecer();
        }
        datos[tamano] = puntaje;
        tamano++;
        subir(tamano - 1);
    }

    /** O(log n). */
    public int sacar() {
        int primero = verPrimero();
        tamano--;
        datos[0] = datos[tamano];
        hundir(0);
        return primero;
    }

    public int size() {
        return tamano;
    }

    private void subir(int i) {
        int padre = (i - 1) / 2;
        while (i > 0 && datos[i] > datos[padre]) {
            cambiar(i, padre);
            i = padre;
            padre = (i - 1) / 2;
        }
    }

    private void hundir(int i) {
        int hijo = 2 * i + 1;
        while (hijo < tamano) {
            if (hijo + 1 < tamano && datos[hijo + 1] > datos[hijo]) {
                hijo++;
            }
            if (datos[i] >= datos[hijo]) {
                return;
            }
            cambiar(i, hijo);
            i = hijo;
            hijo = 2 * i + 1;
        }
    }

    private void cambiar(int i, int j) {
        int temporal = datos[i];
        datos[i] = datos[j];
        datos[j] = temporal;
    }

    private void crecer() {
        int[] nuevos = new int[2 * datos.length];
        for (int i = 0; i < tamano; i++) {
            nuevos[i] = datos[i];
        }
        datos = nuevos;
    }
}
