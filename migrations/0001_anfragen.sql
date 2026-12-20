-- Tabelle für Kontaktanfragen (Cloudflare D1)
CREATE TABLE IF NOT EXISTS anfragen (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  erstellt     TEXT    NOT NULL DEFAULT (datetime('now')),
  anliegen     TEXT    NOT NULL,
  name         TEXT    NOT NULL,
  telefon      TEXT    NOT NULL,
  email        TEXT    NOT NULL,
  fahrzeug     TEXT,
  wunschtermin TEXT,
  nachricht    TEXT    NOT NULL,
  erledigt     INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_anfragen_erstellt ON anfragen (erstellt);
