/* ==========================================================================
   AUTOSERVICE BARAN – Interaktionen & Animationen
   Abhängigkeiten: GSAP, ScrollTrigger, Flip, Lenis (assets/vendor), config.js
   --------------------------------------------------------------------------
   Inhalt:
    1  Setup & Helfer            9  Leistungs-Karten (Tilt)
    2  Inhalte aus config.js     10 Counter & Tacho
    3  Fahrzeugbestand + Filter  11 Import (horizontal gepinnt + Weltkarte)
    4  Kundenstimmen-Slider      12 Werkstatt-Reveal
    5  Preloader & Hero-Intro    13 Formular
    6  Lenis Smooth Scroll       14 Cookie-Banner & Google Maps
    7  Navigation                15 Seitenübergänge
    8  Cursor, Magnet, Reveals
   ========================================================================== */
(() => {
  "use strict";

  /* ---------------------------------------------------------------------- */
  /* 1  SETUP & HELFER                                                       */
  /* ---------------------------------------------------------------------- */
  const SITE = window.SITE || {};
  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const get = (obj, path) => path.split(".").reduce((o, k) => (o ? o[k] : undefined), obj);
  const fmt = new Intl.NumberFormat("de-DE");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const motion = hasGSAP && !reduceMotion;

  if (!motion) root.classList.add("no-motion");
  if (hasGSAP) {
    gsap.registerPlugin(ScrollTrigger);
    if (window.Flip) gsap.registerPlugin(Flip);
  }

  let lenis = null;

  /* ---------------------------------------------------------------------- */
  /* 2  INHALTE AUS CONFIG.JS                                                */
  /* ---------------------------------------------------------------------- */
  const C = SITE.contact || {};
  const isPlaceholder = (v) => !v || /^\s*\[.*\]\s*$/.test(v);

  function bindContent() {
    // Texte
    $$("[data-bind]").forEach((el) => {
      const v = get(SITE, el.dataset.bind);
      if (v !== undefined) el.textContent = v;
    });
    // Links
    const hrefs = {
      tel: `tel:${C.phoneLink}`,
      mail: isPlaceholder(C.email) ? "#kontakt" : `mailto:${C.email}`,
      whatsapp: `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(C.whatsappText || "")}`,
      maps: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(C.mapsQuery || "")}`,
    };
    $$("[data-bind-href]").forEach((el) => {
      const h = hrefs[el.dataset.bindHref];
      if (h) el.setAttribute("href", h);
    });

    // Öffnungszeiten
    const hours = $("[data-hours]");
    if (hours && SITE.hours) {
      hours.innerHTML = SITE.hours.map((h) => `<dt>${esc(h.days)}</dt><dd>${esc(h.time)}</dd>`).join("");
    }

    // Social Icons
    const socials = $("[data-socials]");
    if (socials && SITE.social) {
      const labels = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", google: "Google-Profil" };
      socials.innerHTML = Object.entries(SITE.social)
        .filter(([, url]) => url && url !== "#") // nur echte Profile zeigen, keine toten Links
        .map(([k, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener" aria-label="${labels[k] || k}" data-cursor="hover"><svg class="icon"><use href="#i-${k}"/></svg></a>`)
        .join("");
    }

    // Zahlen
    const stats = $("[data-stats]");
    if (stats && SITE.stats) {
      stats.innerHTML = SITE.stats
        .map((s) => `<div class="stat"><div class="stat__num"><b data-count="${s.value}">${motion ? 0 : fmt.format(s.value)}</b><span>${esc(s.suffix || "")}</span></div><div class="stat__label">${esc(s.label)}</div></div>`)
        .join("");
    }

    // Marquee (Inhalt doppelt für nahtlose Schleife)
    const mq = $("[data-marquee]");
    if (mq && SITE.brands) {
      const items = SITE.brands.map((b) => `<span class="marquee__item">${esc(b)}</span>`).join("");
      mq.innerHTML = items + `<span aria-hidden="true" style="display:contents">${items}</span>`;
    }

    if (SITE.showPlaceholderHints === false) root.classList.add("hide-hints");
    $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
  }

  /* ---------------------------------------------------------------------- */
  /* 3  FAHRZEUGBESTAND + FILTER (animiertes Umsortieren mit GSAP Flip)     */
  /* ---------------------------------------------------------------------- */
  // Platzhalter-Grafik, falls kein Fahrzeugbild hinterlegt ist
  const carPlaceholder = (v) => `
    <svg viewBox="0 0 400 250" role="img" aria-label="Platzhalter-Grafik ${esc(v.brand)} ${esc(v.model)}">
      <text x="200" y="118" text-anchor="middle" font-family="Bebas Neue, Impact, sans-serif" font-size="92" fill="rgba(255,255,255,.05)" textLength="360" lengthAdjust="spacingAndGlyphs">${esc(v.brand.toUpperCase())}</text>
      <ellipse cx="200" cy="200" rx="170" ry="10" fill="rgba(225,6,0,.25)" filter="blur(6px)"/>
      <use href="#logo-car" x="40" y="88" width="320" height="74" />
      <text x="200" y="232" text-anchor="middle" font-family="Inter, sans-serif" font-size="11" letter-spacing="3" fill="#777">FOTO FOLGT</text>
    </svg>`;

  function renderVehicles() {
    const grid = $("[data-vehicles]");
    if (!grid || !SITE.vehicles) return;
    const list = SITE.vehicles;

    grid.innerHTML = list
      .map((v, i) => `
      <article class="vehicle" data-index="${i}" data-brand="${esc(v.brand)}" data-price="${v.price}" data-year="${v.year}" data-km="${v.km}" data-cursor="hover">
        <div class="vehicle__media">
          ${v.example ? '<span class="vehicle__badge">Beispiel</span>' : ""}
          <span class="vehicle__fuel">${esc(v.fuel)}</span>
          ${v.image ? `<img src="${esc(v.image)}" alt="${esc(v.brand)} ${esc(v.model)}, Baujahr ${v.year}" loading="lazy" decoding="async">` : carPlaceholder(v)}
        </div>
        <div class="vehicle__body">
          <div>
            <div class="vehicle__brand">${esc(v.brand)}</div>
            <h3 class="vehicle__model">${esc(v.model)}</h3>
          </div>
          <dl class="vehicle__specs">
            <div><dt>Baujahr</dt><dd>${v.year}</dd></div>
            <div><dt>Kilometer</dt><dd>${fmt.format(v.km)} km</dd></div>
            <div><dt>${v.power ? "Leistung" : "Kraftstoff"}</dt><dd>${esc(v.power || v.fuel)}</dd></div>
          </dl>
          <div class="vehicle__foot">
            <div class="vehicle__price">${fmt.format(v.price)} €</div>
            <a href="#kontakt" class="btn btn--ghost btn--sm magnetic" data-anliegen="Kauf" data-vehicle="${esc(v.brand)} ${esc(v.model)} (${v.year})">Anfragen</a>
          </div>
        </div>
      </article>`)
      .join("");

    // Marken-Filter erzeugen
    const brandsEl = $("[data-filter-brands]");
    const brands = ["Alle", ...new Set(list.map((v) => v.brand))];
    brandsEl.innerHTML = brands
      .map((b, i) => `<button class="pill" role="radio" aria-checked="${i === 0}" data-brand="${i === 0 ? "all" : esc(b)}">${esc(b)}</button>`)
      .join("");

    const state = { brand: "all", price: "all", sort: "default" };
    const cards = $$(".vehicle", grid);

    const apply = () => {
      const flipState = hasGSAP && window.Flip && motion ? Flip.getState(cards) : null;
      const [min, max] = state.price === "all" ? [0, Infinity] : state.price.split("-").map(Number);

      // Sortieren (DOM-Reihenfolge ändern)
      const sorted = [...cards].sort((a, b) => {
        const d = (k) => Number(a.dataset[k]) - Number(b.dataset[k]);
        switch (state.sort) {
          case "price-asc": return d("price");
          case "price-desc": return -d("price");
          case "year-desc": return -d("year");
          case "km-asc": return d("km");
          default: return Number(a.dataset.index) - Number(b.dataset.index);
        }
      });
      sorted.forEach((c) => grid.appendChild(c));

      // Filtern
      let visible = 0;
      cards.forEach((c) => {
        const p = Number(c.dataset.price);
        const show = (state.brand === "all" || c.dataset.brand === state.brand) && p >= min && p <= max;
        c.classList.toggle("is-hidden", !show);
        if (show) visible++;
      });
      $("[data-vehicles-empty]").hidden = visible > 0;

      if (flipState) {
        Flip.from(flipState, {
          duration: 0.75,
          ease: "power3.inOut",
          absolute: true,
          scale: true,
          nested: true,
          onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.6, delay: 0.2 }),
          onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.85, duration: 0.4 }),
          onComplete: () => ScrollTrigger.refresh(),
        });
      } else if (hasGSAP) {
        ScrollTrigger.refresh();
      }
    };

    brandsEl.addEventListener("click", (e) => {
      const btn = e.target.closest(".pill");
      if (!btn) return;
      $$(".pill", brandsEl).forEach((p) => p.setAttribute("aria-checked", p === btn));
      state.brand = btn.dataset.brand;
      apply();
    });
    // Pfeiltasten in der Marken-Radiogroup
    brandsEl.addEventListener("keydown", (e) => {
      if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
      const pills = $$(".pill", brandsEl);
      const i = pills.indexOf(document.activeElement);
      const next = pills[(i + (e.key === "ArrowRight" ? 1 : -1) + pills.length) % pills.length];
      next.focus(); next.click();
    });
    $("[data-filter-price]").addEventListener("change", (e) => { state.price = e.target.value; apply(); });
    $("[data-sort]").addEventListener("change", (e) => { state.sort = e.target.value; apply(); });
  }

  /* ---------------------------------------------------------------------- */
  /* 4  KUNDENSTIMMEN-SLIDER                                                 */
  /* ---------------------------------------------------------------------- */
  function renderReviews() {
    const slider = $("[data-reviews]");
    if (!slider) return;
    const reviews = SITE.reviews || [];
    const stars = (n) => Array.from({ length: n }, () => '<svg class="icon"><use href="#i-star"/></svg>').join("");
    slider.innerHTML = reviews
      .map((r) => `
      <article class="review glass ${isPlaceholder(r.text) ? "review--placeholder" : ""}">
        <div class="review__stars" aria-label="${r.stars} von 5 Sternen">${stars(r.stars || 5)}</div>
        <div class="review__quote" aria-hidden="true">“</div>
        <blockquote>${esc(r.text)}</blockquote>
        <footer><strong>${esc(r.name)}</strong><span>${esc(r.source || "")}</span></footer>
      </article>`)
      .join("");

    const step = () => (slider.firstElementChild ? slider.firstElementChild.offsetWidth + 22 : 300);
    $$("[data-slide]").forEach((b) =>
      b.addEventListener("click", () => slider.scrollBy({ left: step() * Number(b.dataset.slide), behavior: reduceMotion ? "auto" : "smooth" }))
    );
    slider.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") slider.scrollBy({ left: step(), behavior: "smooth" });
      if (e.key === "ArrowLeft") slider.scrollBy({ left: -step(), behavior: "smooth" });
    });

    // Ziehen mit der Maus (Touch scrollt nativ)
    let down = false, startX = 0, startLeft = 0;
    slider.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") return;
      down = true; startX = e.clientX; startLeft = slider.scrollLeft; slider.classList.add("is-drag");
    });
    window.addEventListener("pointermove", (e) => { if (down) slider.scrollLeft = startLeft - (e.clientX - startX); });
    window.addEventListener("pointerup", () => { if (!down) return; down = false; slider.classList.remove("is-drag"); });
  }

  /* ---------------------------------------------------------------------- */
  /* 5  PRELOADER & HERO-INTRO                                               */
  /* ---------------------------------------------------------------------- */
  // Text in Wörter/Buchstaben zerlegen (eigene, schlanke SplitText-Variante)
  function splitChars(el) {
    const text = el.textContent.trim();
    el.setAttribute("aria-label", text);
    el.innerHTML = text
      .split(" ")
      .map((w) => `<span class="word" aria-hidden="true">${[...w].map((c) => `<span class="char">${esc(c)}</span>`).join("")}</span>`)
      .join(" ");
    return { chars: $$(".char", el), revert: () => { el.textContent = text; el.removeAttribute("aria-label"); } };
  }

  function heroIntro() {
    if (!motion) return;
    const title = $("[data-split]");
    const split = splitChars(title);
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.from(".hero__img", { scale: 1.25, duration: 2.4, ease: "power3.out" }, 0)
      .from(".hero__eyebrow", { y: 20, opacity: 0, duration: 1 }, 0.2)
      .from(split.chars, { yPercent: 110, rotationX: -90, opacity: 0, transformOrigin: "50% 100%", duration: 1.2, stagger: 0.028 }, 0.3)
      .from(".hero__sub", { y: 20, opacity: 0, duration: 1 }, 0.9)
      .from(".hero__ctas .btn", { y: 30, opacity: 0, duration: 1, stagger: 0.12 }, 1.0)
      .from(".scroll-ind", { opacity: 0, y: 20, duration: 1 }, 1.3)
      // fromTo mit festem Ziel + clearProps: sonst kann die Leiste oberhalb des Bildschirms hängen bleiben
      .fromTo(".nav", { yPercent: -100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.2, clearProps: "transform,translate,opacity" }, 0.4)
      .add(split.revert); // danach wieder durchgehender Chrom-Verlauf
  }

  function preloader() {
    const pre = $("#preloader");
    const done = () => {
      root.classList.remove("is-loading");
      pre && pre.remove();
      lenis && lenis.start();
      if (hasGSAP) ScrollTrigger.refresh();
      showCookieBanner();
    };
    if (!pre) return done();

    // Wiederholter Besuch in derselben Sitzung oder ohne Animation: kurz halten
    const visited = sessionStorage.getItem("ab-visited");
    sessionStorage.setItem("ab-visited", "1");
    if (!motion) { done(); return; }

    root.classList.add("is-loading");
    lenis && lenis.stop();

    if (visited) {
      gsap.to(pre, { opacity: 0, duration: 0.5, onComplete: () => { done(); } });
      heroIntro();
      return;
    }

    const paths = $$(".preloader__car path", pre);
    paths.forEach((p) => {
      const len = p.getTotalLength();
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
    });

    gsap.timeline({ onComplete: done })
      .to(paths, { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut", stagger: 0.12 })
      .to(".preloader__bar span", { scaleX: 1, duration: 2.1, ease: "power1.inOut" }, 0)
      .to(".preloader__word", { opacity: 1, duration: 0.6 }, 1.0)
      .fromTo(".preloader__word", { y: 12 }, { y: 0, duration: 0.8, ease: "expo.out" }, 1.0)
      .to(".preloader__sub", { opacity: 1, duration: 0.6 }, 1.25)
      .fromTo(".preloader__sweep", { attr: { x: -200 } }, { attr: { x: 760 }, duration: 1.0, ease: "power2.inOut" }, 1.5)
      .to(".preloader__logo", { scale: 0.92, opacity: 0, duration: 0.6, ease: "power2.in" }, 2.45)
      .to(".preloader__bar", { opacity: 0, duration: 0.3 }, 2.45)
      .to(pre, { clipPath: "inset(0 0 100% 0)", duration: 0.9, ease: "expo.inOut" }, 2.8)
      .add(heroIntro, 2.95);

    // Sicherheitsnetz
    setTimeout(() => { if (document.body.contains(pre)) done(); }, 7000);
  }

  function heroScroll() {
    if (!motion) return;
    // Ken-Burns (langsamer Zoom) auf dem Wrapper, Parallax auf dem Bild
    gsap.fromTo(".hero__media picture", { scale: 1 }, { scale: 1.08, duration: 22, ease: "none", repeat: -1, yoyo: true });
    gsap.to(".hero__img", { yPercent: 14, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero__content", { yPercent: -18, opacity: 0, ease: "none", scrollTrigger: { trigger: ".hero", start: "20% top", end: "bottom top", scrub: true } });

    // Scheinwerfer, die über das Bild wandern
    gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: "sine.inOut" } })
      .fromTo(".hero__beam--l", { rotation: -10, xPercent: -8, opacity: 0.25 }, { rotation: 8, xPercent: 6, opacity: 0.6, duration: 7 }, 0)
      .fromTo(".hero__beam--r", { rotation: 12, xPercent: 4, opacity: 0.15 }, { rotation: -6, xPercent: -4, opacity: 0.45, duration: 9 }, 0);
  }

  /* ---------------------------------------------------------------------- */
  /* 6  LENIS SMOOTH SCROLL                                                  */
  /* ---------------------------------------------------------------------- */
  function smoothScroll() {
    if (!motion || typeof window.Lenis === "undefined") return;
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  function scrollToTarget(target) {
    const offset = -($(".nav")?.offsetHeight || 70) + 1;
    if (lenis) lenis.scrollTo(target, { offset, duration: 1.4 });
    else {
      const y = target.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top: y, behavior: reduceMotion ? "auto" : "smooth" });
    }
  }

  /* ---------------------------------------------------------------------- */
  /* 7  NAVIGATION                                                           */
  /* ---------------------------------------------------------------------- */
  function navigation() {
    const nav = $("#nav");
    const burger = $(".nav__burger");
    const menu = $("#mobile-menu");

    // Glassmorphism ab 40px Scroll
    const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // Mobiles Menü
    const setMenu = (open) => {
      burger.setAttribute("aria-expanded", open);
      burger.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
      menu.hidden = !open;
      if (open) {
        lenis && lenis.stop();
        if (motion) gsap.from($$("nav a, .btn", menu), { y: 40, opacity: 0, stagger: 0.05, duration: 0.7, ease: "expo.out" });
        $("a", menu).focus();
      } else lenis && lenis.start();
    };
    burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) { setMenu(false); burger.focus(); } });

    // Anker-Links: sanft scrollen + Formular vorbelegen
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute("href");
      if (id.length < 2) return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      if (!menu.hidden) setMenu(false);
      if (a.dataset.anliegen) prefillForm(a.dataset.anliegen, a.dataset.vehicle);
      scrollToTarget(target);
      history.replaceState(null, "", id);
    });

    // Aktiven Menüpunkt markieren
    if (hasGSAP) {
      $$(".nav__links a").forEach((link) => {
        const sec = $(link.getAttribute("href"));
        if (!sec) return;
        ScrollTrigger.create({
          trigger: sec, start: "top 50%", end: "bottom 50%",
          onToggle: (self) => link.classList.toggle("is-active", self.isActive),
        });
      });
    }
  }

  function prefillForm(anliegen, vehicle) {
    const radio = $(`input[name="anliegen"][value="${anliegen}"]`);
    if (radio) radio.checked = true;
    if (vehicle) {
      const f = $("#f-vehicle");
      f.value = vehicle;
    }
  }

  /* ---------------------------------------------------------------------- */
  /* 8  CURSOR, MAGNETISCHE BUTTONS, REVEALS                                 */
  /* ---------------------------------------------------------------------- */
  function cursor() {
    if (!finePointer || !hasGSAP || reduceMotion) return;
    root.classList.add("has-cursor");
    const wrap = $(".cursor");
    const dot = $(".cursor__dot");
    const ring = $(".cursor__ring");
    const dx = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3" });
    const dy = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3" });
    const rx = gsap.quickTo(ring, "x", { duration: 0.5, ease: "power3" });
    const ry = gsap.quickTo(ring, "y", { duration: 0.5, ease: "power3" });
    window.addEventListener("pointermove", (e) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); wrap.classList.remove("is-hidden"); });
    document.addEventListener("pointerleave", () => wrap.classList.add("is-hidden"));
    const hoverSel = "a, button, select, label.chip, [data-cursor='hover']";
    document.addEventListener("pointerover", (e) => { if (e.target.closest(hoverSel)) wrap.classList.add("is-hover"); });
    document.addEventListener("pointerout", (e) => { if (e.target.closest(hoverSel) && !e.relatedTarget?.closest?.(hoverSel)) wrap.classList.remove("is-hover"); });
  }

  function magnetic() {
    if (!finePointer || !motion) return;
    document.addEventListener("pointermove", (e) => {
      const el = e.target.closest(".magnetic");
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.3;
      const y = (e.clientY - r.top - r.height / 2) * 0.4;
      gsap.to(el, { x, y, duration: 0.4, ease: "power3.out" });
    });
    document.addEventListener("pointerout", (e) => {
      const el = e.target.closest(".magnetic");
      if (el && !el.contains(e.relatedTarget)) gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, .4)" });
    });
  }

  function reveals() {
    if (!motion) return;
    // Einzel-Elemente: Fade-up
    $$("[data-reveal]:not([data-reveal='clip'])").forEach((el) => gsap.set(el, { y: 40 }));
    ScrollTrigger.batch("[data-reveal]:not([data-reveal='clip'])", {
      start: "top 88%", once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.1 }),
    });
    // Gruppen: Kinder gestaffelt
    $$("[data-reveal-group]").forEach((group) => {
      const kids = [...group.children];
      gsap.set(kids, { y: 50 });
      ScrollTrigger.create({
        trigger: group, start: "top 85%", once: true,
        onEnter: () => {
          gsap.to(kids, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.12 });
          $$(".icon-car", group).forEach((i) => i.classList.add("is-in"));
          drawIcons(group);
        },
      });
    });
    // Clip-Path-Reveal (Bilder)
    $$("[data-reveal='clip']").forEach((el) => {
      gsap.fromTo(el, { opacity: 1, clipPath: "inset(100% 0% 0% 0%)" }, {
        clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut",
        scrollTrigger: { trigger: el, start: "top 80%", once: true },
      });
    });
    // Parallax-Bilder
    $$("[data-parallax]").forEach((img) => {
      gsap.fromTo(img, { yPercent: -6 }, {
        yPercent: 6, ease: "none",
        scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true },
      });
    });
  }

  // Strich-Animation der "Warum wir"-Icons
  function drawIcons(scope) {
    $$(".why__icon path, .why__icon circle", scope).forEach((p, i) => {
      const len = p.getTotalLength ? p.getTotalLength() : 200;
      gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut", delay: 0.2 + i * 0.05 });
    });
  }

  /* ---------------------------------------------------------------------- */
  /* 9  LEISTUNGS-KARTEN: 3D-TILT + Glow                                     */
  /* ---------------------------------------------------------------------- */
  function tilt() {
    if (!finePointer || !motion) return;
    $$(".tilt").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", `${px * 100}%`);
        card.style.setProperty("--my", `${py * 100}%`);
        gsap.to(card, { rotationY: (px - 0.5) * 12, rotationX: (0.5 - py) * 12, transformPerspective: 1000, duration: 0.6, ease: "power3.out" });
      });
      card.addEventListener("pointerleave", () => gsap.to(card, { rotationX: 0, rotationY: 0, duration: 1, ease: "elastic.out(1, .5)" }));
    });
  }

  /* ---------------------------------------------------------------------- */
  /* 10 COUNTER & TACHO                                                      */
  /* ---------------------------------------------------------------------- */
  function counters() {
    if (!motion) return;
    $$("[data-count]").forEach((el) => {
      const end = Number(el.dataset.count);
      const obj = { v: 0 };
      ScrollTrigger.create({
        trigger: el, start: "top 90%", once: true,
        onEnter: () => gsap.to(obj, { v: end, duration: 2.2, ease: "power3.out", onUpdate: () => (el.textContent = fmt.format(Math.round(obj.v))) }),
      });
    });
  }

  function tacho() {
    const t = $("[data-tacho]");
    if (!t) return;
    // Skala erzeugen: 0–260 km/h über 240°
    const ticks = $(".tacho__ticks", t);
    const cx = 120, cy = 106, MAX = 260;
    let svg = "";
    for (let v = 0; v <= MAX; v += 10) {
      const a = ((-120 + (v / MAX) * 240) - 90) * (Math.PI / 180);
      const major = v % 40 === 0;
      const r1 = major ? 80 : 84, r2 = 90;
      svg += `<line class="${major ? "major" : ""}" x1="${cx + r1 * Math.cos(a)}" y1="${cy + r1 * Math.sin(a)}" x2="${cx + r2 * Math.cos(a)}" y2="${cy + r2 * Math.sin(a)}"/>`;
      if (major) svg += `<text x="${cx + 68 * Math.cos(a)}" y="${cy + 68 * Math.sin(a) + 3}" text-anchor="middle">${v}</text>`;
    }
    ticks.innerHTML = svg;
    if (!motion) return;

    const needle = $(".tacho__needle", t);
    const arc = $(".tacho__arc", t);
    const val = $(".tacho__value", t);
    const state = { s: 0 };
    gsap.set(needle, { rotation: -120, svgOrigin: "120 106" });
    // Nadel schnellt beim Scrollen hoch (expo.out = schneller Ausschlag)
    gsap.to(state, {
      s: 238, ease: "expo.out",
      scrollTrigger: { trigger: t, start: "top 85%", end: "bottom 35%", scrub: 0.6 },
      onUpdate: () => {
        const f = state.s / MAX;
        gsap.set(needle, { rotation: -120 + f * 240, svgOrigin: "120 106" });
        arc.style.strokeDashoffset = 100 - f * 100;
        val.textContent = Math.round(state.s);
      },
    });
  }

  /* ---------------------------------------------------------------------- */
  /* 11 IMPORT: HORIZONTAL GEPINNT + WELTKARTE MIT FLUGROUTEN               */
  /* ---------------------------------------------------------------------- */
  // Projektion passend zu world-dots.svg (equirektangulär, 80°N bis 58°S)
  const project = (lat, lon) => [((lon + 180) * 1000) / 360, ((80 - lat) * 1000) / 360];
  const HOME = { name: "Weidenstetten", lat: 48.55, lon: 9.99 };
  const ORIGINS = [
    { name: "New York", lat: 40.71, lon: -74.0 },
    { name: "Los Angeles", lat: 34.05, lon: -118.24 },
    { name: "Dubai", lat: 25.2, lon: 55.27 },
    { name: "Tokio", lat: 35.68, lon: 139.69 },
    { name: "Sydney", lat: -33.87, lon: 151.2 },
  ];

  function buildRoutes() {
    const svg = $(".import__routes");
    if (!svg) return [];
    const [hx, hy] = project(HOME.lat, HOME.lon);
    let html = "";
    ORIGINS.forEach((o, i) => {
      const [x, y] = project(o.lat, o.lon);
      const dist = Math.hypot(hx - x, hy - y);
      const cx = (x + hx) / 2, cy = Math.min(y, hy) - dist * 0.28;
      const d = `M${x.toFixed(1)} ${y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${hx.toFixed(1)} ${hy.toFixed(1)}`;
      html += `<path class="route-ghost" d="${d}"/><path class="route" data-route="${i}" d="${d}"/>`;
      html += `<circle class="city-pulse" cx="${x}" cy="${y}" r="5"/><circle class="city" cx="${x}" cy="${y}" r="2.6"/>`;
      html += `<text class="city-label" x="${x}" y="${y + 16}" text-anchor="middle">${o.name}</text>`;
    });
    html += `<circle class="city-pulse" cx="${hx}" cy="${hy}" r="7" style="stroke:#fff"/><circle class="home" cx="${hx}" cy="${hy}" r="4.5"/>`;
    html += `<text class="home-label" x="${hx + 10}" y="${hy - 10}">WEIDENSTETTEN</text>`;
    html += `<path class="plane" d="M0 -5 L12 0 L0 5 L3 0 Z" opacity="0"/>`;
    svg.innerHTML = html;

    const routes = $$(".route", svg);
    routes.forEach((r) => {
      const len = r.getTotalLength();
      r.style.strokeDasharray = len;
      r.style.strokeDashoffset = motion ? len : 0;
    });
    return routes;
  }

  function importSection() {
    const routes = buildRoutes();
    if (!motion) return;
    const section = $(".import");
    const track = $(".import__steps");
    const plane = $(".import__routes .plane");
    const main = routes[0];

    const drawRoutes = (tl, from, span) => {
      routes.forEach((r, i) => tl.to(r, { strokeDashoffset: 0, ease: "power1.inOut", duration: span }, from + i * (span / 3)));
      // Flugzeug entlang der New-York-Route
      const p = { t: 0 };
      tl.set(plane, { opacity: 1 }, from)
        .to(p, {
          t: 1, ease: "power1.inOut", duration: span * 2,
          onUpdate: () => {
            const L = main.getTotalLength();
            const a = main.getPointAtLength(p.t * L);
            const b = main.getPointAtLength(Math.min(L, p.t * L + 1));
            const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
            plane.setAttribute("transform", `translate(${a.x} ${a.y}) rotate(${ang})`);
          },
        }, from);
    };

    const mm = gsap.matchMedia();
    // Desktop/Tablet: horizontal gepinnt
    mm.add("(min-width: 768px)", () => {
      const distance = () => track.scrollWidth - window.innerWidth;
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section, start: "top top", end: () => `+=${distance() + window.innerHeight * 0.5}`,
          pin: true, scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
        },
      });
      tl.to(track, { x: () => -distance(), duration: 1 }, 0)
        .to(".import__progress span", { scaleX: 1, duration: 1 }, 0)
        .fromTo(".import__map", { scale: 1.08 }, { scale: 1, duration: 1 }, 0)
        .from(".step", { opacity: 0.25, duration: 0.15, stagger: 0.14 }, 0);
      drawRoutes(tl, 0.05, 0.4);
    });
    // Mobil: vertikal, Routen zeichnen beim Scrollen
    mm.add("(max-width: 767px)", () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: ".import__map", start: "top 80%", end: "bottom 20%", scrub: 1 } });
      drawRoutes(tl, 0, 0.5);
      gsap.utils.toArray(".step").forEach((s) =>
        gsap.from(s, { y: 40, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: s, start: "top 88%", once: true } })
      );
    });
  }

  /* ---------------------------------------------------------------------- */
  /* 12 WERKSTATT: BILD-REVEAL (Maske öffnet sich beim Scrollen)            */
  /* ---------------------------------------------------------------------- */
  function workshopReveal() {
    if (!motion) return;
    const el = $("[data-workshop-reveal]");
    if (!el) return;
    gsap.timeline({
      scrollTrigger: { trigger: el, start: "top top", end: "+=90%", pin: true, scrub: 1 },
    })
      .fromTo(el, { clipPath: "inset(18% 22% round 24px)" }, { clipPath: "inset(0% 0% round 0px)", ease: "power2.inOut", duration: 1 }, 0)
      .fromTo($("img", el), { scale: 1.3 }, { scale: 1, ease: "power2.out", duration: 1 }, 0)
      .fromTo(".workshop__reveal-text", { scale: 0.8, opacity: 0, y: 60 }, { scale: 1, opacity: 1, y: 0, ease: "power3.out", duration: 0.7 }, 0.25);
  }

  /* ---------------------------------------------------------------------- */
  /* 13 FORMULAR: Validierung + Versand                                      */
  /* ---------------------------------------------------------------------- */
  function contactForm() {
    const form = $(".form");
    if (!form) return;
    const status = $(".form__status", form);
    const msgs = {
      valueMissing: "Bitte füllen Sie dieses Feld aus.",
      typeMismatch: "Bitte geben Sie eine gültige E-Mail-Adresse ein.",
      patternMismatch: "Bitte geben Sie eine gültige Telefonnummer ein.",
      tooShort: "Die Eingabe ist zu kurz.",
    };
    const errorFor = (input) => {
      const v = input.validity;
      if (v.valid) return "";
      if (input.type === "checkbox") return "Bitte stimmen Sie der Datenschutzerklärung zu.";
      for (const k of Object.keys(msgs)) if (v[k]) return msgs[k];
      return "Bitte prüfen Sie Ihre Eingabe.";
    };
    const check = (input) => {
      const field = input.closest(".field");
      const err = field ? $(".field__error", field) : $(".consent__error", form);
      const msg = errorFor(input);
      if (field) field.classList.toggle("is-invalid", !!msg);
      input.setAttribute("aria-invalid", !!msg);
      if (err) err.textContent = msg;
      return !msg;
    };
    const inputs = $$("input[required], textarea[required]", form);
    inputs.forEach((i) => {
      i.addEventListener("blur", () => check(i));
      i.addEventListener("input", () => i.getAttribute("aria-invalid") === "true" && check(i));
    });
    // Wunschtermin: nicht in der Vergangenheit
    const date = $("#f-date");
    if (date) date.min = new Date().toISOString().split("T")[0];
    // Zeitstempel für den Spam-Schutz (Bots füllen in < 3 s aus)
    const started = Date.now();

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const ok = inputs.map(check).every(Boolean);
      if (!ok) {
        const first = $("[aria-invalid='true']", form);
        first && first.focus();
        if (motion) gsap.fromTo(form, { x: -8 }, { x: 0, duration: 0.6, ease: "elastic.out(1, .3)" });
        return;
      }
      const btn = $(".form__submit", form);
      btn.classList.add("is-loading");
      status.className = "form__status";
      status.textContent = "Wird gesendet …";
      try {
        if (location.protocol === "file:") throw new Error("local");
        // Versand an die Cloudflare Pages Function (functions/api/kontakt.js)
        const payload = Object.fromEntries(new FormData(form));
        payload.started = started;
        const res = await fetch(form.action, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const result = await res.json().catch(() => ({}));
        if (res.status === 422 && result.errors) {
          // Server-Prüfung: Fehlermeldungen an die Felder schreiben
          Object.entries(result.errors).forEach(([name, msg]) => {
            const input = form.elements[name];
            const field = input?.closest?.(".field");
            const err = field ? $(".field__error", field) : $(".consent__error", form);
            if (field) field.classList.add("is-invalid");
            if (err) err.textContent = msg;
          });
          status.classList.add("is-error");
          status.textContent = "Bitte prüfen Sie die markierten Felder.";
          return;
        }
        if (!res.ok || !result.ok) throw new Error(res.status);
        form.reset();
        status.classList.add("is-success");
        status.textContent = "Vielen Dank! Ihre Anfrage ist bei uns eingegangen – wir melden uns zeitnah.";
      } catch (err) {
        status.classList.add("is-error");
        status.textContent = `Senden ist gerade nicht möglich. Bitte rufen Sie uns an: ${C.phone}`;
      } finally {
        btn.classList.remove("is-loading");
      }
    });
  }

  /* ---------------------------------------------------------------------- */
  /* 14 COOKIE-BANNER & GOOGLE MAPS (Zwei-Klick-Lösung)                     */
  /* ---------------------------------------------------------------------- */
  const CONSENT_KEY = "ab-consent";
  const getConsent = () => { try { return localStorage.getItem(CONSENT_KEY); } catch { return null; } };

  function loadMap() {
    const box = $("[data-map]");
    if (!box || $("iframe", box)) return;
    const q = encodeURIComponent(C.mapsQuery || "");
    box.innerHTML = `<iframe title="Google Maps: Anfahrt zu Autoservice Baran" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${q}&output=embed"></iframe>`;
  }

  function showCookieBanner(force) {
    const banner = $("#cookie");
    if (!banner) return;
    if (!force && getConsent()) return;
    banner.hidden = false;
    if (motion) gsap.fromTo(banner, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "expo.out" });
  }

  function cookies() {
    const banner = $("#cookie");
    $$("[data-consent]").forEach((b) =>
      b.addEventListener("click", () => {
        try { localStorage.setItem(CONSENT_KEY, b.dataset.consent); } catch {}
        if (b.dataset.consent === "all") loadMap();
        banner.hidden = true;
      })
    );
    $$("[data-open-cookies]").forEach((b) => b.addEventListener("click", () => showCookieBanner(true)));
    $$("[data-load-map]").forEach((b) => b.addEventListener("click", loadMap));
    if (getConsent() === "all") loadMap();
  }

  /* ---------------------------------------------------------------------- */
  /* 15 SEITENÜBERGÄNGE (Impressum / Datenschutz)                           */
  /* ---------------------------------------------------------------------- */
  function pageTransitions() {
    const curtain = $(".curtain");
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[data-transition]");
      if (!a || !motion || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      gsap.fromTo(curtain, { scaleY: 0, transformOrigin: "bottom" }, {
        scaleY: 1, duration: 0.6, ease: "expo.inOut",
        onComplete: () => (window.location.href = a.href),
      });
    });
    // Zurück-Navigation (bfcache): Vorhang zurücksetzen
    window.addEventListener("pageshow", (e) => { if (e.persisted && hasGSAP) gsap.set(curtain, { scaleY: 0 }); });
  }

  /* ---------------------------------------------------------------------- */
  /* START                                                                   */
  /* ---------------------------------------------------------------------- */
  bindContent();
  renderVehicles();
  renderReviews();
  if (!hasGSAP) {
    // Fallback ohne Animationsbibliotheken: alles sofort sichtbar
    $("#preloader")?.remove();
    navigation(); contactForm(); cookies(); tacho(); buildRoutes(); showCookieBanner();
    return;
  }
  smoothScroll();
  // Reihenfolge wichtig: gepinnte Sektionen zuerst, damit alle späteren
  // ScrollTrigger deren Pin-Abstand bei der Positionsberechnung kennen.
  heroScroll();
  importSection();
  workshopReveal();
  navigation();
  cursor();
  magnetic();
  tilt();
  reveals();
  counters();
  tacho();
  contactForm();
  cookies();
  pageTransitions();
  preloader();

  // Nach dem Laden von Schriften/Bildern Positionen neu berechnen
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
