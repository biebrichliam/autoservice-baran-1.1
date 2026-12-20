# Autoservice Baran – Website

Statische One-Page-Website (HTML/CSS/JS, GSAP + ScrollTrigger + Flip + Lenis, lokal gehostet).

## Inhalte pflegen
- **assets/js/config.js** – Telefon, E-Mail, Öffnungszeiten, Social-Links, Zahlen, Marken, Fahrzeugbestand (Array `vehicles`), Bewertungen.
  `showPlaceholderHints: false` blendet die roten Beispiel-Hinweise aus.
- **index.html** – Texte der Sektionen; Telefon/Adresse zusätzlich im Schema.org-Block (`application/ld+json`) und in den Meta-Tags. Domain `www.autoservice-baran.de` ist ein Platzhalter.
- **impressum.html / datenschutz.html** – Platzhaltertexte, rechtlich prüfen lassen.

## Bilder
Showroom- und Werkstattfotos sind vorerst Platzhalter (`assets/img/platzhalter.svg` mit „Foto folgt“, für Hero und Fahrzeug-Hintergrund `platzhalter-hintergrund.svg`) – das Material
kommt noch. Neue Fotos als WebP nach `assets/img/` legen und in `index.html` die vier Stellen mit
`platzhalter`-Bilder austauschen (Hero, Über uns, Fahrzeugbestand-Hintergrund, Werkstatt).
Fahrzeugfotos: Feld `image` in `config.js`.

## Kontaktformular
Läuft über Cloudflare Pages: `functions/api/kontakt.js` prüft die Eingaben und speichert sie in der D1-Datenbank **autoservice-baran-anfragen** (Konfiguration in `wrangler.toml`).
Anfragen ansehen: Cloudflare-Dashboard → Storage & Databases → D1 → autoservice-baran-anfragen → Console:

    SELECT * FROM anfragen ORDER BY id DESC;

Eine Benachrichtigung per E-Mail gibt es noch nicht (dafür braucht es eine eigene Domain bei Cloudflare oder einen Mail-Dienst).

## Lokal ansehen
`npx serve .` im Projektordner, dann http://localhost:3000

## Links
- Live (Entwurf, noindex): https://autoservice-baran-entwurf.pages.dev
- Anfragen-Datenbank (Tab „Console“): https://dash.cloudflare.com/e7f26791feb6ca818765e0ff74254a76/workers/d1/databases/2e7c5f52-a3e0-49e9-8e71-13d3e15629c4
- Pages-Projekt (Deploys, Einstellungen): https://dash.cloudflare.com/e7f26791feb6ca818765e0ff74254a76/pages/view/autoservice-baran-entwurf
