# La bola de nieve: ¿Te imaginas...?

Ella agita el celular (o arrastra la bola, o toca "Agitar"), la nieve lo cubre todo y aparece otro viaje de Navidad que podrían hacer juntos.
Al final la nieve escribe un mensaje y se abre la carta.

## Cambiar los textos
Todo está en `js/config.js`: viajes, mensaje de nieve, carta y colores.

Escenas disponibles: `arbol`, `paris`, `nuevayork`, `japon`, `feria`, `montana`, `playa`, `cafe`, `parque`.

## Probarla
```
node serve.js
```
Abre http://localhost:8090. Para empezar en un viaje concreto: http://localhost:8090/?escena=3

## En el celular
El sensor de movimiento solo funciona con una dirección https, es decir, con la página ya publicada.
En iPhone aparece un permiso de movimiento al tocar "Mirar dentro": hay que aceptarlo.
Si no lo acepta, puede arrastrar la bola o usar el botón.
