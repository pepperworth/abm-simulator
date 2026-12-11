// Startpunkt: baut die Oberfläche auf und lädt dann das Spiel.
import MARKUP from "./markup.js"
document.body.insertAdjacentHTML("afterbegin", MARKUP)
await import("./game.js")
