# ABM-Simulator 3000

Satirischer Behörden-Simulator. Läuft unter https://abm-simulator.cartridge.run

- `cartridge/index.html` – kleine Startseite für Cartridge (Manifest + Lader). `__TAG__` wird beim Veröffentlichen durch den Git-Tag ersetzt.
- `css/style.css` – Aussehen
- `js/main.js` – baut die Oberfläche auf (`js/markup.js`) und lädt `js/game.js`
- Code wird über jsDelivr aus einem festen Git-Tag geladen, z. B. `https://cdn.jsdelivr.net/gh/pepperworth/abm-simulator@v9.1/js/main.js`
