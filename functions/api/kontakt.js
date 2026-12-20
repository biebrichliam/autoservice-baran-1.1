/* ==========================================================================
   Cloudflare Pages Function: POST /api/kontakt
   Nimmt das Kontaktformular entgegen, prüft die Eingaben und speichert sie
   in der D1-Datenbank (Binding "DB", siehe wrangler.toml).

   Anfragen ansehen: Cloudflare-Dashboard → Storage & Databases → D1 →
   autoservice-baran-anfragen → Console:
     SELECT * FROM anfragen ORDER BY id DESC;
   Als erledigt markieren:
     UPDATE anfragen SET erledigt = 1 WHERE id = 5;
   ========================================================================== */

const ANLIEGEN = ["Kauf", "Import", "Werkstatt"];
const LIMITS = { name: 120, telefon: 40, email: 200, fahrzeug: 200, wunschtermin: 10, nachricht: 4000 };

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

const clean = (v, max) => String(v ?? "").replace(/\s+/g, (m) => (m.includes("\n") ? "\n" : " ")).trim().slice(0, max);

export async function onRequestPost({ request, env }) {
  // Nur Anfragen von der eigenen Seite annehmen
  const origin = request.headers.get("Origin");
  if (origin && new URL(origin).host !== new URL(request.url).host) {
    return json({ ok: false, error: "origin" }, 403);
  }

  let data;
  try {
    const type = request.headers.get("Content-Type") || "";
    data = type.includes("application/json")
      ? await request.json()
      : Object.fromEntries(await request.formData());
  } catch {
    return json({ ok: false, error: "invalid" }, 400);
  }

  // Spam-Schutz: verstecktes Feld muss leer sein. Bots bekommen trotzdem "ok",
  // damit sie nicht merken, dass sie aussortiert wurden.
  if (data["bot-field"]) return json({ ok: true });
  // Spam-Schutz: Formular darf nicht schneller als 3 Sekunden ausgefüllt sein
  const started = Number(data.started);
  if (started && Date.now() - started < 3000) return json({ ok: true });

  const f = {};
  for (const [k, max] of Object.entries(LIMITS)) f[k] = clean(data[k], max);
  f.anliegen = ANLIEGEN.includes(data.anliegen) ? data.anliegen : "Kauf";

  const errors = {};
  if (f.name.length < 2) errors.name = "Bitte geben Sie Ihren Namen an.";
  if (!/^[0-9+()\/\s-]{6,}$/.test(f.telefon)) errors.telefon = "Bitte geben Sie eine gültige Telefonnummer ein.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) errors.email = "Bitte geben Sie eine gültige E-Mail-Adresse ein.";
  if (f.nachricht.length < 10) errors.nachricht = "Die Nachricht ist zu kurz.";
  if (f.wunschtermin && !/^\d{4}-\d{2}-\d{2}$/.test(f.wunschtermin)) f.wunschtermin = "";
  if (!data.datenschutz) errors.datenschutz = "Bitte stimmen Sie der Datenschutzerklärung zu.";
  if (Object.keys(errors).length) return json({ ok: false, error: "validation", errors }, 422);

  if (!env.DB) return json({ ok: false, error: "config" }, 500);

  try {
    await env.DB.prepare(
      `INSERT INTO anfragen (anliegen, name, telefon, email, fahrzeug, wunschtermin, nachricht)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)`
    )
      .bind(f.anliegen, f.name, f.telefon, f.email, f.fahrzeug || null, f.wunschtermin || null, f.nachricht)
      .run();
  } catch (err) {
    console.error("D1 insert failed", err);
    return json({ ok: false, error: "storage" }, 500);
  }

  return json({ ok: true });
}

