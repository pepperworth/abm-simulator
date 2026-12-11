# ABM-Simulator 3000

Satirischer Behörden-Simulator. Läuft unter https://abm-simulator.cartridge.run

- `cartridge/index.html` – kleine Startseite für Cartridge (Manifest + Lader). `__TAG__` wird beim Veröffentlichen durch den Commit-Hash ersetzt.
- `css/style.css` – Aussehen
- `js/main.js` – baut die Oberfläche auf (`js/markup.js`) und lädt `js/game.js`
- Code wird über jsDelivr aus einem festen Commit geladen (`@<commit-hash>`), damit Caches nie alte Stände mischen.
