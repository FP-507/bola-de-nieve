/* =========================================================
   LA BOLA DE NIEVE: aquí cambias todos los textos.
   No necesitas tocar los demás archivos.
   ========================================================= */
const CONFIG = {
  // Portada
  portada: "¿Te imaginas...?",
  portadaTexto: "Todas las Navidades que nos faltan caben en esta bola de nieve.",

  // Colores de los personajes (los mismos del museo, con ropa de Navidad)
  him: { hair: "#3b2416", skin: "#f1c7a1", shirt: "#2f7a4f", pants: "#34405e", shoes: "#4a3226" },
  her: { hair: "#18110f", hairShine: "#3a2a24", skin: "#7a4b36", blush: "#8c4a3c", shirt: "#c23a3f", pants: "#3b5a8a", shoes: "#ece4d4" },
  bufandaEl: "#d9534f",
  bufandaElla: "#f0d27a",

  // Los viajes, en orden. Cada vez que agita la bola aparece el siguiente.
  //  escena: "arbol", "paris", "nuevayork", "japon", "feria", "montana",
  //          "playa", "cafe" o "parque"
  //  titulo: corto (por ejemplo, el lugar)
  //  texto:  una o dos frases cortas
  // Puedes agregar, quitar, repetir o cambiar el orden.
  momentos: [
    { escena: "arbol",     titulo: "Esta Navidad",     texto: "Aquí empieza el viaje. Agita la bola y ven conmigo." },
    { escena: "paris",     titulo: "París",       texto: "¿Te imaginas ver encenderse la torre, muertos de frío y abrazados?" },
    { escena: "nuevayork", titulo: "Nueva York",  texto: "¿Te imaginas patinar juntos y caernos los dos a la vez?" },
    { escena: "japon",     titulo: "Japón",       texto: "¿Te imaginas perdernos entre farolitos y no querer volver?" },
    { escena: "feria",     titulo: "Viena",       texto: "¿Te imaginas subir a la rueda y ver toda la ciudad nevada?" },
    { escena: "montana",   titulo: "Noruega",     texto: "¿Te imaginas ver bailar el cielo sin decir nada?" },
    { escena: "playa",     titulo: "El Caribe",   texto: "¿Te imaginas una Navidad descalzos, viendo caer el sol?" },
  ],

  // Lo que forma la nieve al final. Una línea por elemento, máximo 14 letras.
  // Solo letras, números, espacios, ! ¿ ? y ♥ (los acentos se quitan solos).
  mensajeNieve: ["A DONDE SEA", "CONTIGO", "♥"],
  finalTitulo: "Feliz Navidad",
  finalTexto: "Yo sí me lo imagino.",

  // La carta (\n\n separa párrafos)
  cartaPara: "Mi amor:",
  carta:
    "¿Te imaginas todas las Navidades que nos faltan?\n\n" +
    "Yo sí. Me imagino maletas a medio cerrar, fotos movidas, frío, calor, y tú a mi lado en todas.\n\n" +
    "No sé a cuál de estos lugares iremos primero. Pero sé con quién quiero ir.\n\n" +
    "Elige tú el primero. Feliz Navidad. Te amo. ♥",
  cartaDe: "Fidel",
};
