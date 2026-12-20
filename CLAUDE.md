# Autoservice Baran – Hinweise für Claude

- Statische Seite (HTML/CSS/JS, GSAP/Lenis lokal in assets/vendor), kein Build.
- **Deploy = commit + `git push` auf `main`.** Cloudflare Pages (Projekt `autoservice-baran-entwurf`) baut automatisch → https://autoservice-baran-entwurf.pages.dev. Danach mit curl prüfen.
- Inhalte zentral in `assets/js/config.js` (Kontakt, Öffnungszeiten, Fahrzeuge, Zahlen). Telefon/Adresse zusätzlich im JSON-LD in `index.html`.
- Kontaktformular: `functions/api/kontakt.js` → D1-Datenbank `autoservice-baran-anfragen` (Binding `DB` in `wrangler.toml`). Ohne `wrangler.toml` und `functions/` funktioniert das Formular nicht.
- `_headers` setzt noindex (Entwurf) – erst entfernen, wenn der Kunde live gehen will.
- Commit-Nachrichten auf Deutsch.
