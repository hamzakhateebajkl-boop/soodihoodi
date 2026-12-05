/* Weather strip: night lows for Saudi cities. Saudi visitors only.
   Reads weather.json (refreshed every 3 hours by .github/workflows/weather.yml)
   and the chat worker's /geo (Cloudflare's IP lookup: country, and for Saudi
   visitors an approximate city and point; nothing stored).
   - Not in Saudi Arabia, or the lookup fails: nothing is shown.
   - In Saudi and near one of the forecast cities (150 km): the bubble shows
     the coldest night where they are.
   - In Saudi, location unknown: the bubble flips through the main cities.
   - The bubble sits in the bottom corner opposite the chat button and only
     shows once the visitor has scrolled past the team picker.
   - Tapping it opens a card with the visitor's city first, then the main cities.
   - One line is added to the top ticker.
   Hides itself when the data is missing, older than 12 hours, or not cold. */
(function () {
  "use strict";

  var STALE_MS = 12 * 3600e3;
  var COLD = 15;          // a city counts as cold when its coldest night is this or below
  var NEAR_KM = 150;      // how close a visitor must be to a forecast city
  var GEO_MS = 3000;      // give up on the location lookup after this
  var FLIP_MS = 3400;
  var TZ = 3 * 3600e3;    // Saudi time, UTC+3
  var OFF_KEY = "sh_wx_off";
  var GEO_URL = (typeof MARKETS !== "undefined" && MARKETS.geo) || "https://soodihoodi-chat.hamzakhateebajkl.workers.dev/geo";

  // Cloudflare city names that map to a forecast city (lower case).
  var ALIAS = {
    mecca: "makkah", makkah: "makkah", medina: "madinah", madinah: "madinah", "al madinah": "madinah",
    jeddah: "jeddah", jiddah: "jeddah", riyadh: "riyadh", dammam: "dammam", "al khobar": "dammam", khobar: "dammam",
    dhahran: "dammam", qatif: "dammam", tabuk: "tabuk", abha: "abha", "khamis mushait": "abha", "khamis mushayt": "abha",
    hail: "hail", "ha'il": "hail", buraydah: "buraydah", buraidah: "buraydah", unaizah: "buraydah", sakaka: "sakaka",
    arar: "arar", "al qurayyat": "qurayyat", qurayyat: "qurayyat", "hafar al-batin": "hafar", "hafar al batin": "hafar",
    jubail: "jubail", "al jubail": "jubail", hofuf: "ahsa", "al hofuf": "ahsa", "al-ahsa": "ahsa", "al ahsa": "ahsa",
    "al mubarraz": "ahsa", "al kharj": "kharj", kharj: "kharj", dawadmi: "dawadmi", "ad dawadimi": "dawadmi",
    alula: "alula", "al-ula": "alula", "al ula": "alula", yanbu: "yanbu", taif: "taif", "at taif": "taif",
    "al baha": "baha", baha: "baha", bisha: "bisha", najran: "najran", jazan: "jazan", jizan: "jazan"
  };

  var T = {
    ar: {
      eye: "أبرد ليلة هالأسبوع",
      eyeYou: "أبرد ليلة عندك هالأسبوع",
      you: "عندك",
      tonight: "الليلة",
      tomorrow: "بكرة بالليل",
      night: function (day) { return day + " بالليل"; },
      days: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
      cardEye: "توقعات الليالي الجاية",
      cardH: "الليالي بردت… والشتا لسه في أوله",
      colCity: "المدينة",
      colTonight: "الليلة",
      colCold: "أبرد ليلة",
      cta: "اختر هوديك",
      note: "توصيل مجاني لكل دول الخليج · خلال 6–10 أيام عمل",
      credit: "بيانات الطقس: MET Norway",
      tick: function (c) { return "أبرد ليلة هالأسبوع: " + c.ar + " "; },
      tickYou: function (c) { return "أبرد ليلة عندك في " + c.ar + " هالأسبوع: "; },
      open: "توقعات البرد في مدن السعودية",
      close: "إغلاق",
      hide: "إخفاء الطقس"
    },
    en: {
      eye: "Coldest night this week",
      eyeYou: "Coldest night near you this week",
      you: "You",
      tonight: "Tonight",
      tomorrow: "Tomorrow night",
      night: function (day) { return day + " night"; },
      days: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
      cardEye: "Night forecast",
      cardH: "The nights are getting cold, and winter has only just begun",
      colCity: "City",
      colTonight: "Tonight",
      colCold: "Coldest",
      cta: "Pick your hoodie",
      note: "Free delivery to all GCC countries · 6–10 working days",
      credit: "Weather data: MET Norway",
      tick: function (c) { return "Coldest night this week: " + c.en + " "; },
      tickYou: function (c) { return "Coldest night near you in " + c.en + " this week: "; },
      open: "Cold-night forecast for Saudi cities",
      close: "Close",
      hide: "Hide weather"
    }
  };

  var SNOW = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10"/><path d="M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5M3.6 10.4l3.4-.9-.9-3.4M20.4 13.6l-3.4.9.9 3.4M3.6 13.6l3.4.9-.9 3.4M20.4 10.4l-3.4-.9.9-3.4"/></svg>';
  var PIN = '<svg viewBox="0 0 24 24" width="11" height="11" aria-hidden="true" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z"/></svg>';
  var X = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>';

  function lang() { return document.documentElement.lang === "en" ? "en" : "ar"; }
  function t() { return T[lang()]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]; }); }
  function off() { try { return sessionStorage.getItem(OFF_KEY) === "1"; } catch (e) { return false; } }
  function ev(name, d) { try { if (window.SHT && SHT.event) SHT.event(name, d || {}); } catch (e) {} }

  // "Night" = 18:00 that day to 09:00 next morning, Saudi time (same rule as the builder).
  function sDate(ms) { return new Date(ms + TZ).toISOString().slice(0, 10); }
  function curNight(now) {
    var h = new Date(now + TZ).getUTCHours();
    return h < 9 ? sDate(now - 864e5) : sDate(now);
  }
  function addDays(d, n) { return sDate(Date.parse(d + "T12:00:00Z") - TZ + n * 864e5); }

  function nightLabel(d, cur) {
    var L = t();
    if (d === cur) return L.tonight;
    if (d === addDays(cur, 1)) return L.tomorrow;
    var wd = new Date(Date.parse(d + "T12:00:00Z")).getUTCDay();
    return L.night(L.days[wd]);
  }

  function km(aLat, aLon, bLat, bLon) {
    var r = Math.PI / 180, dLat = (bLat - aLat) * r, dLon = (bLon - aLon) * r;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(aLat * r) * Math.cos(bLat * r) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 12742 * Math.asin(Math.sqrt(h));
  }

  // Keep only nights that have not passed yet; recompute tonight and coldest.
  function prepare(data, now) {
    var cur = curNight(now);
    var all = [];
    (data.cities || []).forEach(function (c) {
      var nights = (c.nights || []).filter(function (n) { return n.d >= cur && typeof n.low === "number"; });
      if (nights.length < 2) return;
      var coldest = nights.reduce(function (a, b) { return b.low < a.low ? b : a; });
      all.push({
        id: c.id, ar: c.ar, en: c.en, lat: c.lat, lon: c.lon,
        // files written before the city list grew have no "main" flag: treat all as main
        main: c.main !== undefined ? !!c.main : true,
        tonight: nights[0].d === cur ? nights[0].low : null,
        coldest: coldest
      });
    });
    var byCold = function (a, b) { return a.coldest.low - b.coldest.low; };
    var main = all.filter(function (c) { return c.main; }).sort(byCold);
    return { cur: cur, all: all, main: main, local: null };
  }

  // The forecast city for the visitor: nearest within NEAR_KM, else by city name.
  function findLocal(model, geo) {
    var best = null, bestKm = Infinity;
    if (typeof geo.lat === "number" && typeof geo.lon === "number") {
      model.all.forEach(function (c) {
        if (typeof c.lat !== "number") return;
        var d = km(geo.lat, geo.lon, c.lat, c.lon);
        if (d < bestKm) { bestKm = d; best = c; }
      });
      if (bestKm > NEAR_KM) best = null;
    }
    if (!best && geo.city) {
      var id = ALIAS[String(geo.city).toLowerCase().trim()];
      if (id) best = model.all.filter(function (c) { return c.id === id; })[0] || null;
    }
    // Not cold where they are (Jazan, say): show the cold cities instead.
    return best && best.coldest.low <= COLD ? best : null;
  }

  function build(model) {
    var i = 0, timer = 0, shown = false, cardOpen = false;
    var local = model.local;
    var flip = local ? [local] : model.main;
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

    var root = document.createElement("div");
    root.className = "wx" + (local ? " wx--you" : "");
    root.innerHTML =
      '<div class="wx__card" id="wxCard" role="dialog" aria-modal="false" hidden></div>' +
      '<div class="wx__dock">' +
        '<button class="wx__pill" type="button" aria-expanded="false" aria-controls="wxCard">' +
          '<span class="wx__ic">' + SNOW + '</span>' +
          '<span class="wx__txt"><small class="wx__eye"></small><span class="wx__row"></span></span>' +
        '</button>' +
        '<button class="wx__x" type="button">' + X + '</button>' +
      '</div>';
    document.body.appendChild(root);

    var pill = root.querySelector(".wx__pill");
    var row = root.querySelector(".wx__row");
    var eye = root.querySelector(".wx__eye");
    var xBtn = root.querySelector(".wx__x");
    var card = root.querySelector(".wx__card");

    function cityRow(c) {
      return '<b class="wx__city">' + (local ? '<i class="wx__pin">' + PIN + '</i>' : '') + esc(c[lang()]) + '</b>' +
        '<b class="wx__deg" dir="ltr">' + c.coldest.low + '°</b>' +
        '<span class="wx__when">' + esc(nightLabel(c.coldest.d, model.cur)) + '</span>';
    }

    function paintPill(animate) {
      var L = t(), c = flip[i % flip.length];
      eye.textContent = local ? L.eyeYou : L.eye;
      pill.setAttribute("aria-label", L.open);
      xBtn.setAttribute("aria-label", L.hide);
      if (!animate || reduce) { row.innerHTML = cityRow(c); return; }
      row.classList.add("out");
      setTimeout(function () {
        row.innerHTML = cityRow(c);
        row.classList.remove("out");
        row.classList.add("in");
        requestAnimationFrame(function () { requestAnimationFrame(function () { row.classList.remove("in"); }); });
      }, 220);
    }

    function tr(c, you) {
      var L = t(), k = lang();
      return '<tr class="' + (c.coldest.low <= 10 ? "is-cold" : "") + (you ? " is-you" : "") + '">' +
        '<th scope="row">' + esc(c[k]) + (you ? ' <span class="wx__you">' + PIN + esc(L.you) + '</span>' : '') + '</th>' +
        '<td dir="ltr">' + (c.tonight == null ? "–" : c.tonight + "°") + '</td>' +
        '<td><b dir="ltr">' + c.coldest.low + '°</b> <small>' + esc(nightLabel(c.coldest.d, model.cur)) + '</small></td>' +
      '</tr>';
    }

    function paintCard() {
      var L = t();
      var rows = (local ? tr(local, true) : "") +
        model.main.filter(function (c) { return !local || c.id !== local.id; })
          .map(function (c) { return tr(c, false); }).join("");
      card.setAttribute("aria-label", L.cardEye);
      card.innerHTML =
        '<button class="wx__close" type="button" aria-label="' + esc(L.close) + '">' + X + '</button>' +
        '<span class="wx__ceye">' + esc(L.cardEye) + '</span>' +
        '<p class="wx__h">' + esc(L.cardH) + '</p>' +
        '<table class="wx__tbl"><thead><tr><th scope="col">' + esc(L.colCity) + '</th><th scope="col">' + esc(L.colTonight) +
          '</th><th scope="col">' + esc(L.colCold) + '</th></tr></thead><tbody>' + rows + '</tbody></table>' +
        '<a class="wx__cta" href="#shop">' + esc(L.cta) + '</a>' +
        '<p class="wx__note">' + esc(L.note) + '</p>' +
        '<a class="wx__credit" href="https://www.met.no/en" target="_blank" rel="noopener">' + esc(L.credit) + '</a>';
      card.querySelector(".wx__close").addEventListener("click", function () { setCard(false); pill.focus(); });
      card.querySelector(".wx__cta").addEventListener("click", function () { ev("weather_cta", {}); setCard(false); });
    }

    function tick() {
      clearTimeout(timer);
      if (reduce || cardOpen || !shown || document.hidden || flip.length < 2) return;
      timer = setTimeout(function () { i++; paintPill(true); tick(); }, FLIP_MS);
    }

    function setShown(on) {
      if (on === shown) return;
      shown = on;
      root.classList.toggle("on", on);
      if (!on) setCard(false);
      tick();
    }

    function setCard(on) {
      if (on === cardOpen) return;
      cardOpen = on;
      if (on) { paintCard(); card.hidden = false; requestAnimationFrame(function () { root.classList.add("open"); }); }
      else { root.classList.remove("open"); setTimeout(function () { if (!cardOpen) card.hidden = true; }, 260); }
      pill.setAttribute("aria-expanded", String(on));
      if (on) ev("weather_open", { city: flip[i % flip.length].id, near_you: !!local });
      tick();
    }

    pill.addEventListener("click", function () { setCard(!cardOpen); });
    xBtn.addEventListener("click", function () {
      try { sessionStorage.setItem(OFF_KEY, "1"); } catch (e) {}
      ev("weather_hide", {});
      setShown(false);
      root.remove();
      window.removeEventListener("scroll", onScroll);
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && cardOpen) { setCard(false); pill.focus(); } });
    document.addEventListener("click", function (e) { if (cardOpen && !root.contains(e.target)) setCard(false); });
    document.addEventListener("visibilitychange", tick);

    // Show only after the team picker has scrolled out of view.
    var picker = document.querySelector(".swatchbar") || document.querySelector(".hero");
    var raf = 0;
    function update() {
      raf = 0;
      var past = picker ? picker.getBoundingClientRect().bottom < 0 : window.scrollY > window.innerHeight;
      setShown(past);
    }
    function onScroll() { if (!raf) raf = requestAnimationFrame(update); }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    window.addEventListener("load", onScroll);

    // Follow the site's language switch.
    new MutationObserver(function () { paintPill(false); if (cardOpen) paintCard(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

    paintPill(false);
    update();
  }

  // One line in the top ticker, in both copies so the loop stays seamless.
  // No data-ar here: the site's language switch rewrites the text of those and
  // would drop the blue number, so this line follows the language itself.
  function ticker(model) {
    var c = model.local || model.main[0];
    var you = !!model.local;
    var items = [];
    function paint() {
      var L = t();
      var html = esc(you ? L.tickYou(c) : L.tick(c)) + '<span class="wx-deg" dir="ltr">' + c.coldest.low + '°</span>';
      items.forEach(function (b) { b.innerHTML = html; });
    }
    document.querySelectorAll(".ticker__set").forEach(function (set) {
      var b = document.createElement("b");
      b.className = "wx-tick";
      var star = document.createElement("i");
      star.textContent = "✦";
      set.insertBefore(star, set.firstChild);
      set.insertBefore(b, star);
      items.push(b);
    });
    paint();
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }

  // Visitor location. On a local preview, ?wxgeo=SA:27.5:41.7 (or ?wxgeo=OM)
  // stands in for the real lookup so both cases can be checked.
  function geo() {
    var h = location.hostname;
    if (h === "localhost" || h === "127.0.0.1") {
      var m = /[?&]wxgeo=([^&]+)/.exec(location.search);
      if (m) {
        var p = decodeURIComponent(m[1]).split(":");
        return Promise.resolve({ country: p[0], lat: p[1] ? +p[1] : null, lon: p[2] ? +p[2] : null, city: p[3] || "" });
      }
    }
    var ctl = window.AbortController ? new AbortController() : null;
    if (ctl) setTimeout(function () { ctl.abort(); }, GEO_MS);
    return fetch(GEO_URL, ctl ? { signal: ctl.signal } : {}).then(function (r) { return r.ok ? r.json() : null; });
  }

  function start() {
    if (off() || !window.fetch || !window.Promise) return;
    Promise.all([
      geo().catch(function () { return null; }),
      fetch("weather.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    ]).then(function (res) {
      var g = res[0], data = res[1];
      if (!g || String(g.country || "").toUpperCase() !== "SA") return;   // Saudi visitors only
      if (!data || !data.updated) return;
      var now = Date.now();
      if (now - Date.parse(data.updated) > STALE_MS) return;
      var model = prepare(data, now);
      model.local = findLocal(model, g);
      if (!model.local && (!model.main.length || model.main[0].coldest.low > COLD)) return;
      ticker(model);
      build(model);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
