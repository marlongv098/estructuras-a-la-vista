# Estructuras a la vista

Libro interactivo de estructuras de datos en español, con diagramas que se mueven y código Java. Hecho con React y Vite. Se lee en tres columnas: índice, ejemplo gráfico, y código con texto.

| Capítulo | Secciones | Estado |
| --- | --- | --- |
| 1. Lista enlazada | Simple, doble, circular, invertir una lista, otras propiedades | Escrito |
| 2. Hashing | Tabla hash, colisiones, redimensionar y rehashear, conjuntos y mapas | Escrito |
| 3. Pilas y colas | Pilas, colas | Escrito |
| 4. Árboles | Árboles binarios, recorridos, ancestro común, profundidad y altura, ABB, árbol AVL y sus métodos | Escrito |
| 5. Montículos | Construir un montículo binario, colas de prioridad, Heapsort, otros problemas | Escrito |
| 6. Grafos | Representación, BFS, DFS, componentes conexas, detección de ciclos, Dijkstra, Prim, Kruskal, Floyd-Warshall | Escrito |
| Anexo A. Fundamentos | Lógica formal (con demostraciones en Coq), teoría de conjuntos (con la interface `Set`), funciones, complejidad espacial y temporal | Escrito |

Cada sección de los capítulos trae pasos, práctica libre, dos ejercicios y tres preguntas. Casi todos los ejercicios ejecutan el código que arma el estudiante y muestran en el diagrama lo que produjo. El anexo se lee de corrido: teoría con figuras que se pueden mover y ejercicios con la solución en un desplegable.

## Uso

```
npm install
npm run dev                   # abrir en el navegador
npm test                      # revisa los datos de la lección y el motor
mvn -f java/pom.xml test      # compila y prueba el código Java (Java 17+)
npm run build                 # genera dist/
```

## Cómo está organizado

```
src/motor/       proyección isométrica, animación e intérprete de un Java mínimo
src/libro.js     índice del libro
src/escenas/     dibujan una estructura a partir de un estado
src/lecciones/   textos, estados, líneas resaltadas y preguntas (solo datos)
src/componentes/ la interfaz, en React; App.jsx la une
src/practicas/   lo que ocurre en la práctica libre de cada lección; memoria.js y memoria-tabla.js ejecutan el código
src/ejercicios/  problemas de cada capítulo y su revisión
src/anexo/       textos y ejercicios del anexo (solo datos), y su formato: LaTeX entre $…$, código entre ~…~
src/App.jsx      une todo: pasos, práctica, ejercicios y dirección (#simples-3)
src/datos.js     secciones, código Java, sesiones y avance guardado
coq/Logica.v     demostraciones del anexo A.1; «npm run coq» las comprueba y guarda lo que responde Coq en cada paso
java/            código que se muestra en la lección, con sus pruebas JUnit
```

La página lee los archivos `.java` directamente: el código que ve el estudiante es el mismo que se compila y se prueba. Con Coq pasa igual: después de cambiar `coq/Logica.v` hay que correr `npm run coq`, que necesita Coq instalado (probado con 8.18 y con Rocq 9.2). La publicación no lo necesita.

`npm run vista` genera la página en un solo archivo, para compartir una vista previa.

Para agregar una lección: escribir su clase Java con pruebas, su archivo en `src/lecciones/`, su práctica en `src/practicas/` y sumarla a los dos `index.js`. Los ejercicios se agregan en `src/ejercicios/`: cada uno indica su código y los casos que debe cumplir. `npm test` revisa que cada línea resaltada exista en el código y que los diagramas sean coherentes.

## Publicar en GitHub Pages

1. Subir el proyecto a un repositorio (público, si la cuenta es gratuita), rama `main`.
2. En **Settings → Pages**, elegir **GitHub Actions** como fuente.
3. Cada `push` a `main` ejecuta las pruebas y publica.

## Créditos

Código, textos y dibujos propios. La idea de lecciones por pasos con diagramas en perspectiva se inspira en [Algo Lab](https://byte-sized-algorithms.vercel.app/), de Dilum Sanjaya. Fuentes Atkinson Hyperlegible Next y Mono, del Braille Institute (licencia OFL 1.1). Fórmulas con KaTeX (licencia MIT). El anexo parte del libro [Estructuras Discretas I](https://marlongv098.github.io/Libros/Estructuras_Discretas_I/intro.html), del mismo autor.

Licencia del proyecto: por definir.
