# Estructuras a la vista

Estructuras de datos paso a paso, en español, con diagramas que se mueven y código Java. Hay cuatro lecciones: **Pilas**, **Listas simplemente enlazadas**, **Listas doblemente enlazadas** e **Invertir una lista enlazada**. Cada una trae 9 pasos, práctica libre y 3 preguntas.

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
src/motor/       proyección isométrica y animación; no conocen ninguna estructura
src/escenas/     dibujan una estructura a partir de un estado
src/lecciones/   textos, estados, líneas resaltadas y preguntas (solo datos)
src/practicas/   lo que ocurre en la práctica libre de cada lección
src/principal.js une todo: pasos, práctica, preguntas y dirección (#simples-3)
java/            código que se muestra en la lección, con sus pruebas JUnit
```

La página lee los archivos `.java` directamente: el código que ve el estudiante es el mismo que se compila y se prueba.

Para agregar una lección: escribir su clase Java con pruebas, su archivo en `src/lecciones/`, su práctica en `src/practicas/` y sumarla a los dos `index.js`. `npm test` revisa que cada línea resaltada exista en el código y que los diagramas sean coherentes.

## Publicar en GitHub Pages

1. Subir el proyecto a un repositorio (público, si la cuenta es gratuita), rama `main`.
2. En **Settings → Pages**, elegir **GitHub Actions** como fuente.
3. Cada `push` a `main` ejecuta las pruebas y publica.

## Créditos

Código, textos y dibujos propios. La idea de lecciones por pasos con diagramas en perspectiva se inspira en [Algo Lab](https://byte-sized-algorithms.vercel.app/), de Dilum Sanjaya. Fuentes Atkinson Hyperlegible Next y Mono, del Braille Institute (licencia OFL 1.1).

Licencia del proyecto: por definir.
