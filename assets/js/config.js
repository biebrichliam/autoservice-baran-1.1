/* ==========================================================================
   AUTOSERVICE BARAN – zentrale Inhalte & Daten
   --------------------------------------------------------------------------
   Hier pflegen Sie Kontaktdaten, Öffnungszeiten, Social-Links, Zahlen,
   Marken und den Fahrzeugbestand. Alles, was in eckigen Klammern steht
   (z. B. "[E-Mail eintragen]"), ist ein Platzhalter und muss ersetzt werden.

   WICHTIG: Telefonnummer und Adresse stehen zusätzlich im SEO-Block
   (<script type="application/ld+json">) in index.html – bei Änderungen
   bitte dort ebenfalls anpassen.
   ========================================================================== */

window.SITE = {
  /* Blendet die roten "Beispiel"-Hinweise bei Platzhalter-Zahlen ein/aus.
     Auf false setzen, sobald echte Werte eingetragen sind. */
  showPlaceholderHints: true,

  company: {
    name: "Autoservice Baran",
    suffix: "Autohaus",
    slogan: "Ihr nächstes Fahrzeug wartet auf euch.",
  },

  contact: {
    phone: "0170 350 3544",            // Anzeige
    phoneLink: "+491703503544",        // für tel:-Links (international, ohne Leerzeichen)
    whatsapp: "491703503544",          // für wa.me-Links (ohne +)
    whatsappText: "Hallo Autoservice Baran, ich habe eine Anfrage:",
    email: "[E-Mail eintragen]",       // z. B. info@autoservice-baran.de
    street: "Geislinger Straße 67",
    zip: "89197",
    city: "Weidenstetten",
    mapsQuery: "Geislinger Straße 67, 89197 Weidenstetten",
  },

  /* Öffnungszeiten – einfach Texte ersetzen */
  hours: [
    { days: "Montag – Freitag", time: "[Uhrzeit eintragen]" },
    { days: "Samstag",          time: "[Uhrzeit eintragen]" },
    { days: "Sonntag",          time: "[geschlossen / Uhrzeit]" },
  ],

  /* Social Media – "#" durch echte URLs ersetzen. Leere Einträge ("") werden ausgeblendet. */
  // Profil-URLs eintragen; "#" oder leer = Symbol wird nicht angezeigt
  social: {
    instagram: "#",
    facebook: "#",
    tiktok: "#",
    google: "#",   // Google-Unternehmensprofil
  },

  /* Zahlen-Counter (Platzhalterwerte!) */
  stats: [
    { value: 500,  suffix: "+", label: "Verkaufte Fahrzeuge" },
    { value: 1000, suffix: "+", label: "Zufriedene Kunden" },
    { value: 10,   suffix: "",  label: "Jahre Erfahrung" },
    { value: 15,   suffix: "",  label: "Importländer" },
  ],

  /* Marquee-Band */
  brands: ["Mercedes-Benz", "Audi", "BMW", "Porsche", "Land Rover", "Volkswagen", "Range Rover", "Bentley", "Lamborghini", "Toyota", "Ford", "Tesla"],

  /* ------------------------------------------------------------------------
     FAHRZEUGBESTAND
     Jedes Fahrzeug ist ein Objekt. Felder:
       brand, model, year, km, price (Zahl in €), fuel, power (optional),
       gearbox (optional), image (optional: Pfad zu einem Bild, z. B.
       "assets/img/fahrzeuge/c63.webp" – sonst wird eine Grafik angezeigt),
       example: true  → zeigt das Label "Beispiel". Bei echten Fahrzeugen
       weglassen oder auf false setzen.
     ------------------------------------------------------------------------ */
  vehicles: [
    { brand: "Mercedes-Benz", model: "C 63 AMG Coupé",       year: 2019, km: 48000, price: 54900, fuel: "Benzin", power: "476 PS", gearbox: "Automatik", example: true },
    { brand: "Audi",          model: "A6 Avant 50 TDI quattro", year: 2021, km: 62000, price: 41900, fuel: "Diesel", power: "286 PS", gearbox: "Automatik", example: true },
    { brand: "Land Rover",    model: "Range Rover Sport HSE",  year: 2020, km: 71000, price: 58900, fuel: "Diesel", power: "300 PS", gearbox: "Automatik", example: true },
    { brand: "BMW",           model: "M340i xDrive Touring",   year: 2022, km: 29000, price: 52500, fuel: "Benzin", power: "374 PS", gearbox: "Automatik", example: true },
    { brand: "Porsche",       model: "Macan S",                year: 2019, km: 55000, price: 49900, fuel: "Benzin", power: "354 PS", gearbox: "PDK",       example: true },
    { brand: "Mercedes-Benz", model: "E 220 d T-Modell",       year: 2020, km: 89000, price: 27900, fuel: "Diesel", power: "194 PS", gearbox: "Automatik", example: true },
    { brand: "Volkswagen",    model: "Golf 8 GTI",             year: 2021, km: 34000, price: 29900, fuel: "Benzin", power: "245 PS", gearbox: "DSG",       example: true },
    { brand: "Audi",          model: "RS Q3 Sportback",        year: 2022, km: 21000, price: 64900, fuel: "Benzin", power: "400 PS", gearbox: "Automatik", example: true },
    { brand: "BMW",           model: "X5 xDrive45e",           year: 2021, km: 52000, price: 56900, fuel: "Hybrid", power: "394 PS", gearbox: "Automatik", example: true },
  ],

  /* Kundenstimmen: Hier NUR echte Bewertungen eintragen.
     Solange die Liste Platzhalter enthält, werden Platzhalter-Karten angezeigt. */
  reviews: [
    { name: "[Name]", text: "[Bewertung einfügen]", stars: 5, source: "Google" },
    { name: "[Name]", text: "[Bewertung einfügen]", stars: 5, source: "Google" },
    { name: "[Name]", text: "[Bewertung einfügen]", stars: 5, source: "Google" },
    { name: "[Name]", text: "[Bewertung einfügen]", stars: 5, source: "Google" },
  ],
};
