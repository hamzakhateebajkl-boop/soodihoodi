/* =========================================================
   SoodiHoodi — measurement
   1. Ad pixels: Meta, TikTok, Snapchat.
   2. Visit analytics: Google tag (Google Analytics 4) and Microsoft Clarity.

   Everything loads when the page opens, unless the visitor has said no.
   The cookie bar shows on the first visit. "No thanks" stores "no", clears
   the tools' cookies and reloads the page without them; they stay off on later visits.
   The choice is kept in localStorage ("sh_consent": "yes" | "no") and can be
   changed from the privacy page (any element with data-sh-consent).

   The IDs below are public identifiers, not secrets. A tool with an empty ID
   is skipped.

   Payment is on Stripe's page, so Purchase is sent from here when the
   customer lands back on the site paid (app.js, purchased()).
   app.js calls window.SHT.track(name, data) for:
     ViewContent, AddToCart, InitiateCheckout, Lead, Purchase
   data: { value, currency, ids: [...], qty, id }  (id = payment reference,
   used so a platform never counts the same order twice)

   This file also sends its own page events to Google Analytics and Clarity:
     see_<section>            a section crossed the middle of the screen
     scroll_25 / 50 / 75 / 100   how far down the page the visitor got
     pick_<edition>           a team was chosen (place = where on the page)
     cart_open, offer_shown, offer_closed, team_sheet_open,
     family_builder_open, chat_open, lang_switch
   Each one is sent once per page view, except pick_ and the open/close ones.
   No names, emails, phone numbers or typed text are ever sent.
   ========================================================= */
(function () {
  var PIX = {
    meta: "1452624470352088",
    tiktok: "DC187L3C77U4QHD87QN0",
    snap: "5945c8d1-c1e8-42b5-9585-515666ff3401"   // pixel of the Sanadeeg L.L.C-FZ Snapchat account (7 Dec 2026)
  };
  var GTAG = "GTM-NPLDS4ZR";   // Google tag of the Analytics property "soodihoodi.com" (measurement ID G-2RXSLKK646)
  var CLARITY = "";            // Microsoft Clarity project ID. Empty until the project exists.
  var KEY = "sh_consent";
  var loaded = false;          // the tools have been loaded on this page view
  var off = false;             // the visitor said no during this page view
  // Events that arrive before the tools are loaded wait here.
  var Q = window.SHTQ = window.SHTQ || [];

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function isEn() {
    var r = document.documentElement;
    return r.getAttribute("data-lang") === "en" || r.getAttribute("lang") === "en";
  }

  function load() {
    if (loaded) return;
    loaded = true;
    off = false;

    /* Meta pixel */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    window.fbq("consent", "grant");
    window.fbq("init", PIX.meta);
    window.fbq("track", "PageView");

    /* TikTok pixel */
    !function (w, d, t) {
      w.TiktokAnalyticsObject = t; var ttq = w[t] = w[t] || [];
      ttq.methods = ["page", "track", "identify", "instances", "debug", "on", "off", "once", "ready", "alias", "group", "enableCookie", "disableCookie", "holdConsent", "revokeConsent", "grantConsent"];
      ttq.setAndDefer = function (t, e) { t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))); }; };
      for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]);
      ttq.instance = function (t) { for (var e = ttq._i[t] || [], n = 0; n < ttq.methods.length; n++) ttq.setAndDefer(e, ttq.methods[n]); return e; };
      ttq.load = function (e, n) {
        var r = "https://analytics.tiktok.com/i18n/pixel/events.js";
        ttq._i = ttq._i || {}; ttq._i[e] = []; ttq._i[e]._u = r; ttq._t = ttq._t || {}; ttq._t[e] = +new Date; ttq._o = ttq._o || {}; ttq._o[e] = n || {};
        var o = d.createElement("script"); o.type = "text/javascript"; o.async = !0; o.src = r + "?sdkid=" + e + "&lib=" + t;
        var a = d.getElementsByTagName("script")[0]; a.parentNode.insertBefore(o, a);
      };
      ttq.load(PIX.tiktok); ttq.page();
    }(window, document, "ttq");

    /* Snap pixel */
    (function (e, t, n) {
      if (e.snaptr) return; var a = e.snaptr = function () { a.handleRequest ? a.handleRequest.apply(a, arguments) : a.queue.push(arguments); };
      a.queue = []; var s = "script", r = t.createElement(s); r.async = !0; r.src = n;
      var u = t.getElementsByTagName(s)[0]; u.parentNode.insertBefore(r, u);
    })(window, document, "https://sc-static.net/scevent.min.js");
    window.snaptr("init", PIX.snap, {});
    window.snaptr("track", "PAGE_VIEW");

    /* Google tag (Google Analytics 4). Same snippet Google gives, loaded from here. */
    if (GTAG) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date());
      var g = document.createElement("script");
      g.async = true; g.src = "https://www.googletagmanager.com/gtm.js?id=" + GTAG;
      document.head.appendChild(g);
    }

    /* Microsoft Clarity (scroll maps and session replays; typed text is masked by Clarity). */
    if (CLARITY) {
      (function (c, l, a, r, i, t, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
        y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
      })(window, document, "clarity", "script", CLARITY);
    }

    // The home page is the product page.
    if (location.pathname === "/" || location.pathname === "/index.html") track("ViewContent", {});
    while (Q.length) { var q = Q.shift(); track(q[0], q[1]); }
  }

  /* Switch everything off for the rest of this page view and clear the cookies the tools set. */
  function stop() {
    off = true;
    try { if (window.fbq) window.fbq("consent", "revoke"); } catch (e) {}
    try { if (window.ttq && window.ttq.revokeConsent) window.ttq.revokeConsent(); } catch (e) {}
    try {
      if (window.gtag) window.gtag("consent", "update", {
        analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied"
      });
    } catch (e) {}
    try { if (window.clarity) { window.clarity("consent", false); window.clarity("stop"); } } catch (e) {}
    try {
      var own = ["_fbp", "_fbc", "_ttp", "_tt_enable_cookie", "_scid", "_scid_r", "_sctr", "_ga", "_gid", "_gcl_au", "_clck", "_clsk"];
      var host = location.hostname, root = host.replace(/^www\./, "");
      document.cookie.split(";").forEach(function (c) {
        var n = c.split("=")[0].replace(/^\s+/, "");
        if (own.indexOf(n) < 0 && n.indexOf("_ga_") !== 0) return;
        ["", ";domain=" + host, ";domain=." + root].forEach(function (d) {
          document.cookie = n + "=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/" + d;
        });
      });
    } catch (e) {}
  }

  var MAP = {
    ViewContent:      { meta: "ViewContent",      tt: "ViewContent",      snap: "VIEW_CONTENT",   ga: "view_item" },
    AddToCart:        { meta: "AddToCart",        tt: "AddToCart",        snap: "ADD_CART",       ga: "add_to_cart" },
    InitiateCheckout: { meta: "InitiateCheckout", tt: "InitiateCheckout", snap: "START_CHECKOUT", ga: "begin_checkout" },
    Lead:             { meta: "Lead",             tt: "SubmitForm",       snap: "SIGN_UP",        ga: "generate_lead" },
    Contact:          { meta: "Contact",          tt: "Contact",          snap: "CUSTOM_EVENT_1", ga: "whatsapp_order" },
    Purchase:         { meta: "Purchase",         tt: "CompletePayment",  snap: "PURCHASE",       ga: "purchase" }
  };

  function track(name, d) {
    if (!MAP[name] || off) return;
    if (!loaded) { if (name === "Purchase" && Q.length < 5) Q.push([name, d]); return; }
    d = d || {};
    var m = MAP[name], ids = d.ids || [];
    try {
      var meta = { content_type: "product" };
      if (ids.length) meta.content_ids = ids;
      if (d.value != null) { meta.value = d.value; meta.currency = d.currency; }
      if (d.qty) meta.num_items = d.qty;
      if (d.id) window.fbq("track", m.meta, meta, { eventID: d.id }); else window.fbq("track", m.meta, meta);
    } catch (e) {}
    try {
      var tt = { content_type: "product" };
      if (ids.length) tt.contents = ids.map(function (id) { return { content_id: String(id) }; });
      if (d.value != null) { tt.value = d.value; tt.currency = d.currency; }
      if (d.id) window.ttq.track(m.tt, tt, { event_id: d.id }); else window.ttq.track(m.tt, tt);
    } catch (e) {}
    try {
      var sn = {};
      if (ids.length) sn.item_ids = ids.map(String);
      if (d.value != null) { sn.price = d.value; sn.currency = d.currency; }
      if (d.qty) sn.number_items = d.qty;
      if (d.id) sn.transaction_id = d.id;
      window.snaptr("track", m.snap, sn);
    } catch (e) {}
    try {
      if (GTAG) {
        var ga = {};
        if (ids.length) ga.items = ids.map(function (id) { return { item_id: String(id), item_brand: "SoodiHoodi" }; });
        if (d.value != null) { ga.value = d.value; ga.currency = d.currency; }
        if (d.id) ga.transaction_id = d.id;
        window.gtag("event", m.ga, ga);
      }
    } catch (e) {}
    try { if (CLARITY && window.clarity) window.clarity("event", m.ga); } catch (e) {}
  }

  /* Page events: Google Analytics and Clarity only. */
  function ev(name, p) {
    if (!loaded || off) return;
    try { if (GTAG) window.gtag("event", name, p || {}); } catch (e) {}
    try { if (CLARITY && window.clarity) window.clarity("event", name); } catch (e) {}
  }

  function watch() {
    var once = {};
    function one(name, p) { if (once[name]) return; once[name] = 1; ev(name, p); }
    function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, ""); }

    // Sections: which ones a visitor actually reaches (the section crosses the middle of the screen).
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (x) {
          if (!x.isIntersecting) return;
          var el = x.target, n = el.id || String(el.className || "").split(" ")[0] || el.tagName;
          io.unobserve(el);
          one("see_" + slug(n), { section: slug(n) });
        });
      }, { rootMargin: "-35% 0px -35% 0px" });
      var list = document.querySelectorAll("main > section, body > footer");
      for (var i = 0; i < list.length; i++) io.observe(list[i]);
    }

    // Scroll depth.
    var marks = [25, 50, 75, 100], waiting = false;
    function depth() {
      waiting = false;
      var h = document.documentElement, full = h.scrollHeight - window.innerHeight;
      if (full < 200) return;
      var p = (window.pageYOffset || h.scrollTop || 0) / full * 100;
      for (var i = 0; i < marks.length; i++) if (p >= marks[i] - 1) one("scroll_" + marks[i], { percent: marks[i] });
    }
    window.addEventListener("scroll", function () {
      if (waiting) return; waiting = true;
      (window.requestAnimationFrame || setTimeout)(depth);
    }, { passive: true });

    // Taps: team choice, language, chat.
    document.addEventListener("click", function (e) {
      var t = e.target;
      if (!t || !t.closest) return;
      var b = t.closest("[data-ed]");
      if (b) { ev("pick_" + slug(b.getAttribute("data-ed")), { place: slug(String(b.className || "").split(" ")[0]) }); return; }
      if (t.closest("#langBtn")) ev("lang_switch", {});
      else if (t.closest(".shc-fab")) ev("chat_open", {});
    }, true);

    // Panels that open and close by the "open" class.
    function panel(id, opened, closed) {
      var el = document.getElementById(id);
      if (!el || !window.MutationObserver) return;
      var was = el.classList.contains("open");
      new MutationObserver(function () {
        var now = el.classList.contains("open");
        if (now === was) return;
        was = now;
        if (now) ev(opened, {}); else if (closed) ev(closed, {});
      }).observe(el, { attributes: true, attributeFilter: ["class"] });
    }
    panel("cart", "cart_open");
    panel("offer", "offer_shown", "offer_closed");
    panel("teamSheet", "team_sheet_open");
    panel("famPage", "family_builder_open");
  }

  window.SHT = { track: track, event: ev };

  function bar() {
    if (document.getElementById("shConsent")) return;
    var en = isEn();
    var el = document.createElement("div");
    el.id = "shConsent";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", en ? "Cookies" : "ملفات تعريف الارتباط");
    el.dir = en ? "ltr" : "rtl";
    el.style.cssText = "position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483000;max-width:560px;margin:0 auto;" +
      "background:#0B1220;color:#F7F8FA;border-radius:14px;padding:14px 16px;box-shadow:0 8px 28px rgba(0,0,0,.35);" +
      "font:14px/1.6 'Noto Kufi Arabic',Tahoma,Arial,sans-serif;display:flex;gap:12px;align-items:center;flex-wrap:wrap";
    var txt = en
      ? 'We use cookies to measure visits to this site and how our ads perform. Tap "No thanks" to switch them off. <a href="/privacy/" style="color:#F2B233">Privacy</a>'
      : 'نستخدم ملفات تعريف الارتباط لقياس زيارات الموقع وأداء إعلاناتنا. اضغط «لا شكراً» لإيقافها. <a href="/privacy/" style="color:#F2B233">الخصوصية</a>';
    el.innerHTML = '<p style="margin:0;flex:1 1 260px">' + txt + '</p>' +
      '<span style="display:flex;gap:8px">' +
      '<button type="button" data-c="no" style="font:inherit;font-weight:700;padding:8px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.4);background:transparent;color:#F7F8FA;cursor:pointer">' + (en ? "No thanks" : "لا شكراً") + '</button>' +
      '<button type="button" data-c="yes" style="font:inherit;font-weight:700;padding:8px 16px;border-radius:999px;border:0;background:#F2B233;color:#0B1220;cursor:pointer">' + (en ? "OK" : "موافق") + '</button>' +
      '</span>';
    el.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("button[data-c]");
      if (!b) return;
      var v = b.getAttribute("data-c");
      set(v);
      el.remove();
      // No: clear the cookies, then reload so none of the tools is left running on this page.
      // Language, team and cart are kept in localStorage, so the visitor loses nothing.
      if (v === "no") { if (loaded) { stop(); location.reload(); } }
      else if (!loaded) load();
    });
    document.body.appendChild(el);
  }

  function start() {
    var c = get();
    if (c !== "no") load();
    if (c !== "yes" && c !== "no") bar();
    watch();
    // "Change my choice" links (privacy page).
    document.addEventListener("click", function (e) {
      var a = e.target && e.target.closest && e.target.closest("[data-sh-consent]");
      if (!a) return;
      e.preventDefault();
      bar();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
