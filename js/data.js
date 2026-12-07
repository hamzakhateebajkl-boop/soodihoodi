/* =========================================================
   SoodiHoodi — catalogue data
   ---------------------------------------------------------
   This is the ONLY file you edit to change products, prices,
   or colourways. See README.md for how `sallaId` gets filled
   in once the Salla store exists.
   ========================================================= */

/* ---------------------------------------------------------
   SALLA CONNECTION
   Fill these in after the Salla store is created.
   `domain` is your store address, e.g. "soodihoodi.salla.sa"
   --------------------------------------------------------- */
const SALLA = {
  domain: "",            // e.g. "soodihoodi.salla.sa"  ← leave "" to run in demo mode
  currency: "OMR",        // base currency. Visitors see their own: see MARKETS
  freeShipping: 0,        // 0 = delivery is always free (since 11 Nov 2026)
  instalments: 0,        // 0 = no "or 4 payments of" line. Set 4 only when Tabby / Tamara is live at checkout

  /* VAT registration in KSA is only mandatory above SAR 375,000 of annual
     taxable turnover (voluntary from SAR 187,500). A brand-new store is
     normally NOT registered — so this stays false until you actually are.
     Flipping it to true shows the "prices include 15% VAT" line. */
  vatRegistered: false,
  vatRate: 15,

  /* WhatsApp order fallback. International format, digits only (e.g. Omani
     number "96891234567" or Saudi "9665xxxxxxxx"). Used in two situations:
     1. BEFORE the Salla store exists → every checkout goes to WhatsApp.
     2. AFTER Salla is live → multi-item carts go to WhatsApp, because
        Salla Instant Purchase links carry exactly one product each.
     Leave "" to disable (checkout then stays in demo mode until Salla). */
  whatsapp: "96876771754"
};

/* ---------------------------------------------------------
   SHOPIFY CHECKOUT (headless)
   The site stays the storefront; Shopify runs cart + payment.
   Checkout builds a cart permalink:
     https://<domain>/cart/<variantId>:<qty>,...
   Keys are "<productId>-<editionId>-<sizeId>". Set domain ""
   to disable (falls back to WhatsApp).
   --------------------------------------------------------- */
const SHOPIFY = {
  /* DORMANT until the store has a live payment method (gateway or COD
     via a KSA fulfilment partner). Until then checkout goes to WhatsApp.
     To activate: set domain to "yk3hk2-pu.myshopify.com". */
  domain: "",   // OFF since 3 Dec 2026: card payment on Stripe is the only way to pay on the site. "shop.soodihoodi.com" would send carts to Shopify's checkout again.
  variants: {
    "classic-zaeem-adult": "53971290620269", "classic-zaeem-kids": "53971290653037", "classic-zaeem-baby": "67757252477293",
    "classic-ameed-adult": "53971290685805", "classic-ameed-kids": "53971290718573", "classic-ameed-baby": "67757252510061",
    "classic-raqi-adult":  "53971290751341", "classic-raqi-kids":  "53971290784109", "classic-raqi-baby":  "67757252542829",
    "classic-faris-adult": "53971290816877", "classic-faris-kids": "53971290849645", "classic-faris-baby": "67757252575597",
    "classic-laith-adult": "53971290882413", "classic-laith-kids": "53971290915181", "classic-laith-baby": "67757252608365"
  }
};

/* ---------------------------------------------------------
   CARD PAYMENT (Stripe Checkout)
   When `endpoint` is set, Checkout posts the cart to the chat Worker's
   /pay, which prices it and returns a Stripe payment page. Shopify's
   checkout is skipped. If the payment page cannot be opened, the next
   tap on Checkout sends the order to WhatsApp instead, so it is never
   lost. Set endpoint "" to go back to the Shopify checkout above.
   Prices and discounts are repeated in chat-worker/worker.js (PAY):
   change them in both places.
   --------------------------------------------------------- */
const STRIPE_PAY = {
  endpoint: "https://soodihoodi-chat.hamzakhateebajkl.workers.dev/pay"
};

/* ---------------------------------------------------------
   READY STOCK
   The chat Worker's /stock returns how many of each piece are ready
   at the warehouse ("zaeem-adult": 10). A piece that has run out is
   still sold, marked "made to order" with a 14–21 day delivery
   promise (cart, payment page, order). Set endpoint "" to switch off.
   --------------------------------------------------------- */
const STOCK = {
  endpoint: "https://soodihoodi-chat.hamzakhateebajkl.workers.dev/stock"
};

/* ---------------------------------------------------------
   CURRENCY BY COUNTRY
   Base currency is OMR. A visitor sees prices in their own GCC
   currency, picked from their IP country (Cloudflare lookup via the
   chat worker's /geo; nothing stored). Until that answers, the device
   time zone / browser region is used. They can change it with the
   currency picker; the choice is remembered. Outside the GCC: OMR.
   `dp` = decimal places of the currency's smallest unit.
   --------------------------------------------------------- */
const MARKETS = {
  base: "OMR",
  geo: "https://soodihoodi-chat.hamzakhateebajkl.workers.dev/geo",   // "" = no IP lookup
  list: [
    { cc: "OM", cur: "OMR", dp: 3, ar: "ر.ع", en: "OMR", nameAr: "عُمان",    nameEn: "Oman",         tz: ["Asia/Muscat"] },
    { cc: "SA", cur: "SAR", dp: 2, ar: "ر.س", en: "SAR", nameAr: "السعودية", nameEn: "Saudi Arabia", tz: ["Asia/Riyadh"] },
    { cc: "AE", cur: "AED", dp: 2, ar: "د.إ", en: "AED", nameAr: "الإمارات", nameEn: "UAE",          tz: ["Asia/Dubai"] },
    { cc: "KW", cur: "KWD", dp: 3, ar: "د.ك", en: "KWD", nameAr: "الكويت",   nameEn: "Kuwait",       tz: ["Asia/Kuwait"] },
    { cc: "QA", cur: "QAR", dp: 2, ar: "ر.ق", en: "QAR", nameAr: "قطر",      nameEn: "Qatar",        tz: ["Asia/Qatar"] },
    { cc: "BH", cur: "BHD", dp: 3, ar: "د.ب", en: "BHD", nameAr: "البحرين",  nameEn: "Bahrain",      tz: ["Asia/Bahrain"] }
  ]
};

/* ---------------------------------------------------------
   FIRST-VISIT OFFER

   `endpoint` takes a form-handler URL that accepts a POST — Formspree,
   Getform, Basin, or a Google Form. Two minutes to set up, and it is the
   only thing standing between this popup and a real mailing list.

   Until it is set, a submission falls back to opening WhatsApp with the
   name and email prefilled, exactly as checkout already does — so a lead
   is never silently lost. Set `endpoint` and the fallback stops.
   --------------------------------------------------------- */
/* ---------------------------------------------------------
   LAUNCH
   opensAt is the moment orders open (ISO date, Saudi time). null means
   "Launching soon" with no date: the site stays public for browsing and
   the family builder, but checkout is locked and the cart is kept for the
   customer. Every element with class "pl" (pre-launch) is removed
   automatically once orders open. (14 Nov 2026: back to "Launching soon".)
   --------------------------------------------------------- */
const LAUNCH = { opensAt: "2026-11-26T00:00:00+03:00" };   // orders opened 26 Nov 2026; null = back to "Launching soon"

const OFFER = {
  enabled: true,      // ON again 23 Nov 2026: sign-up code = 15% on FAMILY orders only (Shopify SOODI15: min 2 pieces, once per customer, no stacking with the family discount).
  pct: 15,
  minPieces: 2,        // the code needs this many pieces; keep level with chat-worker/worker.js (PAY.code)
  delayMs: 8000,       // not used since 7 Dec 2026: the sheet opens after the first add to basket
  code: "SOODI15",
  img: "img/offer-family.webp",  // the whole family, every edition, from the ad campaign     // Shopify discount: 15% off, one use per customer; shown right after sign-up
  /* Sign-ups go to the chat Worker, which forwards them to the team's
     Telegram and keeps them in Workers KV for later export. */
  endpoint: "https://soodihoodi-chat.hamzakhateebajkl.workers.dev/lead",
  storageKey: "sh_offer_v1"
};

/* The edition every first-time visitor lands on. Named rather than taken
   from EDITIONS[0], so reordering the list can never silently change the
   first impression. Returning visitors keep their own last choice. */
const DEFAULT_EDITION = "zaeem"; // زعيم الدفا

/* ---------------------------------------------------------
   EDITIONS
   Colour-inspired only. No club names, crests, or marks.
   --------------------------------------------------------- */
const EDITIONS = [
  {
    id: "zaeem",
    img: "img/zaeem.jpg",
    card: "img/ed/zaeem.webp", // 4:5 lookbook shot for the editions rail
    /* product-card shots: same three models, garment re-coloured per edition */
    shots: {
      adult: "img/shot-zaeem-adult.jpg",
      kids:  "img/shot-zaeem-kids.jpg",
      baby:  "img/shot-zaeem-baby.jpg"
    },
    /* ~6 KB square crops of the same shots, for the bundle builder's
       per-person picker — parents pick a design by seeing it, not by
       decoding a colour chip. */
    thumbs: {
      adult: "img/thumb/shot-zaeem-adult.webp",
      kids:  "img/thumb/shot-zaeem-kids.webp",
      baby:  "img/thumb/shot-zaeem-baby.webp"
    },
    fam: "img/fam-zaeem.jpg",
    cut: "img/cut/fam-zaeem.webp",
    scale: "img/scale-v2-zaeem.jpg",
    life: "img/stadium-zaeem.jpg",
    sky: "#8FC9FF", // light backdrop wash behind the hero family // hero cutout — people only, transparent bg // family gallery shot — section hides for editions without one
    ink: "#0B4EA2",   // text-safe dark variant — NEVER use primary for text on white
    ar: "زعيم الدفا",
    en: "Za'eem Al-Dafa",
    tagAr: "أزرق ملكي وأبيض ناصع",
    tagEn: "Royal blue, clean white",
    primary: "#0B4EA2",
    secondary: "#FFFFFF",
    accent:  "#7FB6FF",
    glow:    "#1C6FD8"
  },
  {
    id: "ameed",
    fam: "img/fam-ameed.jpg",
    cut: "img/cut/fam-ameed.webp",
    scale: "img/scale-v2-ameed.jpg",
    life: "img/stadium-ameed.jpg",
    sky: "#FFD98A", // light backdrop wash behind the hero family // hero cutout — people only, transparent bg
    fg: "#14161A",
    img: "img/ameed.jpg",
    card: "img/ed/ameed.webp", // 4:5 lookbook shot for the editions rail
    /* product-card shots: same three models, garment re-coloured per edition */
    shots: {
      adult: "img/shot-ameed-adult.jpg",
      kids:  "img/shot-ameed-kids.jpg",
      baby:  "img/shot-ameed-baby.jpg"
    },
    /* ~6 KB square crops of the same shots, for the bundle builder's
       per-person picker — parents pick a design by seeing it, not by
       decoding a colour chip. */
    thumbs: {
      adult: "img/thumb/shot-ameed-adult.webp",
      kids:  "img/thumb/shot-ameed-kids.webp",
      baby:  "img/thumb/shot-ameed-baby.webp"
    },
    ink: "#7A5C00",   // text-safe dark variant — NEVER use primary for text on white
    ar: "عميد المدرجات",
    en: "Ameed Al-Mudarrajat",
    tagAr: "أصفر ملكي على أسود",
    tagEn: "Royal yellow on black",
    primary: "#F2C020",
    secondary: "#0B0B0C",
    accent:  "#FFDE73",
    glow:    "#D9A400"
  },
  {
    id: "raqi",
    fam: "img/fam-raqi.jpg",
    cut: "img/cut/fam-raqi.webp",
    scale: "img/scale-v2-raqi.jpg",
    life: "img/stadium-raqi.jpg",
    sky: "#9ADFB8", // light backdrop wash behind the hero family // hero cutout — people only, transparent bg
    img: "img/raqi.jpg",
    card: "img/ed/raqi.webp", // 4:5 lookbook shot for the editions rail
    /* product-card shots: same three models, garment re-coloured per edition */
    shots: {
      adult: "img/shot-raqi-adult.jpg",
      kids:  "img/shot-raqi-kids.jpg",
      baby:  "img/shot-raqi-baby.jpg"
    },
    /* ~6 KB square crops of the same shots, for the bundle builder's
       per-person picker — parents pick a design by seeing it, not by
       decoding a colour chip. */
    thumbs: {
      adult: "img/thumb/shot-raqi-adult.webp",
      kids:  "img/thumb/shot-raqi-kids.webp",
      baby:  "img/thumb/shot-raqi-baby.webp"
    },
    ink: "#046A38",   // text-safe dark variant — NEVER use primary for text on white
    ar: "راقي السهرة",
    en: "Raqi Al-Sahra",
    tagAr: "أخضر ملكي بخطوط بيضاء",
    tagEn: "Regal green, fine white lines",
    primary: "#046A38",
    secondary: "#FFFFFF",
    accent:  "#6FD9A4",
    glow:    "#089B54"
  },
  {
    id: "faris",
    fam: "img/fam-faris.jpg",
    cut: "img/cut/fam-faris.webp",
    scale: "img/scale-v2-faris.jpg",
    life: "img/stadium-faris.jpg",
    sky: "#FFE08A", // light backdrop wash behind the hero family // hero cutout — people only, transparent bg
    fg: "#14161A",
    img: "img/faris.jpg",
    card: "img/ed/faris.webp", // 4:5 lookbook shot for the editions rail
    /* product-card shots: same three models, garment re-coloured per edition */
    shots: {
      adult: "img/shot-faris-adult.jpg",
      kids:  "img/shot-faris-kids.jpg",
      baby:  "img/shot-faris-baby.jpg"
    },
    /* ~6 KB square crops of the same shots, for the bundle builder's
       per-person picker — parents pick a design by seeing it, not by
       decoding a colour chip. */
    thumbs: {
      adult: "img/thumb/shot-faris-adult.webp",
      kids:  "img/thumb/shot-faris-kids.webp",
      baby:  "img/thumb/shot-faris-baby.webp"
    },
    ink: "#1C3F94",
    ar: "فارس الليل",
    en: "Faris Al-Layl",
    tagAr: "أصفر وأزرق ملكي",
    tagEn: "Yellow and royal blue",
    primary: "#FFD400",
    secondary: "#1C3F94",
    accent:  "#FFE873",
    glow:    "#C9A500"
  },
  {
    id: "laith",
    fam: "img/fam-laith.jpg",
    cut: "img/cut/fam-laith.webp",
    scale: "img/scale-v2-laith.jpg",
    life: "img/stadium-laith.jpg",
    sky: "#E8DCC8", // light backdrop wash behind the hero family // hero cutout — people only, transparent bg
    fg: "#14161A",
    img: "img/laith.jpg",
    card: "img/ed/laith.webp", // 4:5 lookbook shot for the editions rail
    /* product-card shots: same three models, garment re-coloured per edition */
    shots: {
      adult: "img/shot-laith-adult.jpg",
      kids:  "img/shot-laith-kids.jpg",
      baby:  "img/shot-laith-baby.jpg"
    },
    /* ~6 KB square crops of the same shots, for the bundle builder's
       per-person picker — parents pick a design by seeing it, not by
       decoding a colour chip. */
    thumbs: {
      adult: "img/thumb/shot-laith-adult.webp",
      kids:  "img/thumb/shot-laith-kids.webp",
      baby:  "img/thumb/shot-laith-baby.webp"
    },
    ink: "#1A1A1A",
    ar: "ليث الشتا",
    en: "Laith Al-Shita",
    tagAr: "أبيض بخطوط سوداء",
    tagEn: "White with black lines",
    primary: "#ECECEC",
    secondary: "#101114",
    accent:  "#F5F5F5",
    glow:    "#6B6E76"
  }
];

/* ---------------------------------------------------------
   SIZES
   --------------------------------------------------------- */
/* Parents shop by age, not by our category names, so the age band is the
   headline on every size control and the category name is the subtitle.

   Sizes follow the factory's own garments (October 2026), not our earlier
   spec: lengths 64, 84 and 95 cm. The fit bands come from the factory's
   size chart, which shows real wearers: 64 cm on a 96 cm three-year-old
   falls to the ankle; 84 cm on a 150 cm fifteen-year-old lands at the knee;
   95 cm on a 175 cm adult lands just above it. A hem reaches the knee at
   roughly 55% of the wearer's height, so each size covers the knee up to
   about 120 / 155 / 175 cm.

   The ids stay baby / kids / adult because the Shopify variant mapping and
   the photo file names use them; only the labels changed:
     baby  -> Kids     (64 cm)
     kids  -> Juniors  (84 cm)
     adult -> Adults   (95 cm)
   Widths are still to come from the factory's spec sheet. */
const SIZES = {
  /* lengthCm = the hoodie itself, measured flat from the top of the shoulder to the hem.
     fit = the wearer's height. reach = where the hem lands, from the factory's size chart
     (photos of real wearers): 64 cm on a 96 cm toddler, 84 cm on a 150 cm teen, 95 cm on a 175 cm adult. */
  baby:  { ar: "أطفال",  en: "Kids",    ageAr: "2–6 سنوات",    ageEn: "Ages 2–6",  lengthCm: 64,
           fitAr: "85–120 سم",  fitEn: "85–120 cm",
           reachAr: "للكاحل تقريباً، على طفل طوله 96 سم", reachEn: "About the ankle on a 96 cm toddler" },
  kids:  { ar: "ناشئين", en: "Juniors", ageAr: "7–14 سنة",     ageEn: "Ages 7–14", lengthCm: 84,
           fitAr: "120–155 سم", fitEn: "120–155 cm",
           reachAr: "للركبة، على طول 150 سم", reachEn: "The knee on a 150 cm teen" },
  adult: { ar: "كبار",   en: "Adults",  ageAr: "15 سنة فأكثر", ageEn: "Ages 15+",  lengthCm: 95,
           fitAr: "155 سم فأكثر", fitEn: "155 cm and up",
           reachAr: "فوق الركبة بشوي، على طول 175 سم", reachEn: "Just above the knee on a 175 cm adult" }
};

/* ---------------------------------------------------------
   FAMILY BUNDLE
   The whole point is getting one household to buy two or three.

   Tiered, not flat: every extra person visibly raises the discount, which
   is the only reason a "family bundle" persuades anyone. Highest matching
   tier wins. Change the percentages to whatever your margin supports —
   Capped at 15% since 1 Nov 2026: drop-shipped parcels cost 160–210 SAR
   each, so a 20% tier made the biggest family orders the thinnest.
   --------------------------------------------------------- */
const BUNDLE = {
  tiers: [
    { min: 3, pct: 15 },
    { min: 2, pct: 10 }
  ]
};

/* ---------------------------------------------------------
   PACKS — one-tap starting points for the bundle builder.

   These are NOT fixed SKUs. Two adults plus one kid, with five editions to
   choose from per person, would be 125 variants — and the whole point is
   that a household supporting two different clubs can still buy together.
   So a pack just pre-fills the builder with a row per person; the shopper
   then picks the edition for each row independently.
   --------------------------------------------------------- */
/* `mix` is the edition shown — and loaded — for each slot. They are
   deliberately DIFFERENT teams: the pack card is the one place on the page
   that has to teach, at a glance and without copy, that a household split
   between clubs can still order together. The builder then lets any row
   change, and "match all" collapses the set to one team in a tap. */
const PACKS = [
  { id: "trio-kid",   ar: "عائلة + ناشئ",      en: "Family + junior",
    slots: ["adult", "adult", "kids"],
    mix:   ["zaeem", "ameed", "raqi"] },
  { id: "trio-baby",  ar: "عائلة + طفل",       en: "Family + kid",
    slots: ["adult", "adult", "baby"],
    mix:   ["raqi", "faris", "zaeem"] },
  { id: "quad-kids",  ar: "عائلة + 2 ناشئين",  en: "Family + 2 juniors",
    slots: ["adult", "adult", "kids", "kids"],
    mix:   ["zaeem", "laith", "ameed", "faris"] },
  { id: "quad-mixed", ar: "عائلة + ناشئ وطفل", en: "Family + junior & kid",
    slots: ["adult", "adult", "kids", "baby"],
    mix:   ["ameed", "zaeem", "raqi", "laith"] },
  { id: "siblings",   ar: "طقم الإخوان",       en: "Siblings kit",
    slots: ["kids", "baby"],
    mix:   ["faris", "raqi"] }
];

/* ---------------------------------------------------------
   PRODUCTS

   `sallaId`     → numeric product id from the Salla dashboard.
   `instantUrl`  → Salla "Instant Purchase" link (رابط الشراء المباشر).
                   Dashboard → Products → ⋯ → Instant Purchase.
                   Requires a paid plan + guest checkout enabled.
                   This is the only public way to send a shopper from an
                   external site straight into Salla's checkout.

   Leave both null to stay in demo mode.
   --------------------------------------------------------- */
const PRODUCTS = [
  {
    id: "classic",
    sallaId: null,
    instantUrl: null,
    ar: "الهودي البطانية الكلاسيكي",
    en: "The Classic Blanket Hoodie",
    descAr: "طبقتين، مقاس واسع، وجيب كنغر كبير. نقطة البداية الصح.",
    descEn: "Two layers, oversized cut, big kangaroo pocket. The right place to start.",
    sizes: ["adult", "kids", "baby"],
    /* Nothing below 200 SAR. Unit cost is ~100–120, but the ladder between
       sizes deliberately does NOT track fabric cost — a matching family set
       is the product, and a 149 price tag makes the whole line read cheap. */
    /* Fixed prices per currency, not live conversion: all six GCC currencies
       are pegged (KWD to a basket), so these stay level with each other.
       Matched to the SAR ladder (399/339/299) within about 1%.
       When Shopify goes live, set the SAME fixed prices per market there. */
    prices: {
      OMR: { adult: 40.9,  kids: 34.9,  baby: 30.9 },
      SAR: { adult: 399,   kids: 339,   baby: 299 },
      AED: { adult: 389,   kids: 329,   baby: 289 },
      KWD: { adult: 32.5,  kids: 27.5,  baby: 24.5 },
      QAR: { adult: 389,   kids: 329,   baby: 289 },
      BHD: { adult: 39.9,  kids: 33.9,  baby: 29.9 }
    },
    compareAt: {},   // per currency, e.g. { SAR: { adult: 449 } }. Empty: never sold at a higher price
    badgeAr: "الأكثر مبيعاً",
    badgeEn: "Best seller"
  }
];
/* "terrace" (إصدار المدرجات / The Terrace Edition — 450 gsm, longer
   sleeves, lined phone pocket) removed 2026-09-16: no physical product
   yet. Re-add here when it actually exists. */

/* ---------------------------------------------------------
   UI STRINGS used by JS-rendered markup
   --------------------------------------------------------- */
const T = {
  addToCart:   { ar: "أضف إلى السلة",        en: "Add to cart" },
  opensSoon:   { ar: "الإطلاق قريباً",       en: "Launching soon" },
  checkoutBtn: { ar: "إتمام الطلب",          en: "Checkout" },
  chooseSize:  { ar: "اختر المقاس",           en: "Choose a size" },
  added:       { ar: "تمّت الإضافة إلى السلة", en: "Added to your cart" },
  removed:     { ar: "تم الحذف",              en: "Removed" },
  emptyCart:   { ar: "سلّتك فاضية",           en: "Your cart is empty" },
  emptyHint:   { ar: "اختر إصدارك وابدأ",     en: "Pick an edition to start" },
  remove:      { ar: "حذف",                   en: "Remove" },
  splitPay:    { ar: "أو 4 دفعات بـ",         en: "or 4 payments of" },
  freeLeft:    { ar: "باقي لك",               en: "You're" },
  freeLeft2:   { ar: "للشحن المجاني",         en: "away from free shipping" },
  freeGot:     { ar: "توصيل مجاني لفترة محدودة ✓", en: "Free delivery for a limited time ✓" },
  pickEdition: { ar: "اختر هذا الإصدار",      en: "Choose this edition" },
  curLabel:    { ar: "العملة",                en: "Currency" },
  from:        { ar: "يبدأ من",                en: "From" },
  edSwitched:  { ar: "تم اختيار",             en: "Switched to" },
  soonBadge:   { ar: "قريباً",                 en: "Soon" },
  soonMsg:     { ar: "هذا الإصدار قريباً — تابعنا وبنعلمك أول ما ينزل",
                 en: "This edition is coming soon — follow us and we'll tell you the moment it drops" },
  /* {pct} is filled from the live BUNDLE tier, so the copy can never drift
     out of sync with the actual discount the cart is applying. */
  codeLabel:   { ar: "عندك كود خصم؟",            en: "Have a discount code?" },
  codePh:      { ar: "اكتب الكود",                en: "Enter code" },
  codeApply:   { ar: "تطبيق",                     en: "Apply" },
  codeRemove:  { ar: "إزالة",                     en: "Remove" },
  codeOn:      { ar: "كود {code}: خصم {pct}٪ مطبّق ✓", en: "Code {code}: {pct}% off applied ✓" },
  codeMin:     { ar: "الكود يشتغل على طلب من {n} قطع أو أكثر.", en: "This code works on orders of {n} or more pieces." },
  codeSame:    { ar: "خصم العائلة عندك {pct}٪ أصلاً. يُطبَّق الخصم الأكبر.", en: "Your family discount is already {pct}%. The bigger discount applies." },
  codeBad:     { ar: "الكود غير صحيح.",            en: "This code is not valid." },
  bundleAdd1:  { ar: "أضف قطعة وحدة ووفّر {pct}٪ على الطلب",
                 en: "Add 1 more and save {pct}% on your order" },
  bundleAdd2:  { ar: "أضف قطعتين ووفّر {pct}٪ على الطلب",
                 en: "Add 2 and save {pct}% on your order" },
  bundleOn:    { ar: "خصم العائلة {pct}٪ مفعّل ✓", en: "Family discount {pct}% applied ✓" },
  saved:       { ar: "وفّرت",                    en: "You saved" },
  total:       { ar: "المجموع",                  en: "Total" },
  chooseEd:    { ar: "اختر الإصدار",             en: "Choose an edition" },
  changeTeam:  { ar: "غيّر فريقك",               en: "Change your team" },
  offerThanks: { ar: "تمام! بنرسل لك الكود على الإيميل.",
                 en: "Done — we'll email you the code." },
  offerCopied: { ar: "تم نسخ الكود ✓",          en: "Code copied ✓" },
  offerWa:     { ar: "خصم {pct}% — الاسم: {name} — الإيميل: {mail}",
                 en: "{pct}% off — Name: {name} — Email: {mail}" },
  bldEmpty:    { ar: "ابدأ بطقم جاهز فوق، أو أضف أول واحد من الأزرار تحت.",
                 en: "Start from a ready pack above, or add your first person below." },
  bldAddAll:   { ar: "أضف {n} قطع إلى السلة",    en: "Add all {n} to cart" },
  bldMatch:    { ar: "خلّهم كلهم {ed}",          en: "Match all to {ed}" },
  bldMixed:    { ar: "كل واحد وفريقه",           en: "Everyone picks their own" },
  packSave:    { ar: "وفّر {pct}٪",              en: "Save {pct}%" },
  shopTeam:    { ar: "فريقك",                    en: "Your team" },
  shopTeamGo:  { ar: "اختر فريقك",               en: "Choose your team" },
  famTitle:    { ar: "طقم العائلة",              en: "Your family set" },
  famHint:     { ar: "لكل شخص: اختر فريقه. المقاس حسب العمر.",
                 en: "For each person, pick a team. The size goes by age." },
  famPick:     { ar: "اختر فرقهم",               en: "Pick their teams" },
  famOwn:      { ar: "صمّم طقمك",                en: "Build your own" },
  famOwnS:     { ar: "اختر العدد والمقاسات بنفسك", en: "Choose who and which sizes" },
  famOwnGo:    { ar: "ابدأ",                     en: "Start" },
  famEmpty:    { ar: "أضف أول شخص من الأزرار تحت.", en: "Add the first person with the buttons below." },
  famCount:    { ar: "{n} قطع",                  en: "{n} pieces" },
  back:        { ar: "رجوع",                     en: "Back" },
  person:      { ar: "الشخص {n}",                en: "Person {n}" },
  buyFrom:     { ar: "من {p} · توصيل مجاني لكل دول الخليج", en: "From {p} · free delivery across the GCC" },
  obarGo:      { ar: "ابدأ طلبك",                en: "Start your order" },
  obarSub:     { ar: "توصيل مجاني لفترة محدودة · وفّر حتى {pct}٪", en: "Free delivery, limited time · save up to {pct}%" },
  obarBtn:     { ar: "اطلب",                     en: "Order" },
  obarIn:      { ar: "في السلة: {n}",            en: "In your cart: {n}" },
  obarCart:    { ar: "السلة",                    en: "View cart" },
  removeWho:   { ar: "حذف {who}",                en: "Remove {who}" },
  cm:          { ar: "سم",                       en: "cm" },
  famSizesT:   { ar: "المقاسات والأسعار",         en: "Sizes and prices" },
  kitLen:      { ar: "طول الهودي",               en: "Hoodie length" },
  age:         { ar: "العمر",                    en: "Age" },
  fits:        { ar: "يناسب طول الشخص",          en: "Fits wearer height" },
  reach:       { ar: "وين يوصل",                 en: "Where it lands" },
  hoodieCm:    { ar: "هودي {cm} سم",             en: "{cm} cm hoodie" },
  offerFam:    { ar: "كم شخص بالعيلة؟",           en: "How many in your family?" },
  bldAdded:    { ar: "تمّت إضافة {n} قطع",       en: "Added {n} items" },
  subtotal:    { ar: "قبل الخصم",                en: "Before discount" },
  waIntro:     { ar: "السلام عليكم، أبغى أطلب من SoodiHoodi:",
                 en: "Hi! I'd like to order from SoodiHoodi:" },
  waTotal:     { ar: "الإجمالي",                 en: "Total" },
  waBundle:    { ar: "بعد خصم العائلة {pct}٪",   en: "after {pct}% family discount" },
  waPayLine:   { ar: "رابط الدفع المباشر (Apple Pay / Google Pay / بطاقة):",
                 en: "Direct payment link (Apple Pay / Google Pay / card):" },
  waSent:      { ar: "فتحنا لك واتساب لإكمال الطلب 🟢", en: "Opening WhatsApp to complete your order 🟢" },
  payOpening:  { ar: "نفتح لك صفحة الدفع الآمن…",   en: "Opening the secure payment page…" },
  payError:    { ar: "ما قدرنا نفتح صفحة الدفع. اضغط مرة ثانية ونكمل طلبك على واتساب.",
                 en: "We couldn't open the payment page. Tap again and we'll finish your order on WhatsApp." },
  paidTitle:   { ar: "تم الدفع، طلبك تأكّد ✓",    en: "Payment received. Your order is confirmed ✓" },
  mtoBadge:    { ar: "خلصت الدفعة الأولى · نصنعها لك خلال 14–21 يوم", en: "First batch sold out · made for you in 14–21 days" },
  mtoLine:     { ar: "تُصنع بالطلب · التوصيل خلال 14–21 يوم", en: "Made to order · delivery in 14–21 days" },
  mtoCart:     { ar: "في سلّتك قطع تُصنع بالطلب، فالطلب كامل يوصلك خلال 14–21 يوم.",
                 en: "Your cart has made-to-order pieces, so the whole order arrives in 14–21 days." },
  paidBodyLate:{ ar: "وصلنا طلبك وبنجهّزه. يوصلك إيصال الدفع على الإيميل، ونرسل لك رقم التتبع أول ما ينشحن. في طلبك قطع تُصنع بالطلب، فالتوصيل خلال 14–21 يوم.",
                 en: "We have your order and are getting it ready. Your payment receipt is on its way by email, and we'll send your tracking number as soon as it ships. Your order includes made-to-order pieces, so delivery takes 14–21 days." },
  paidBody:    { ar: "وصلنا طلبك وبنجهّزه. يوصلك إيصال الدفع على الإيميل، ونرسل لك رقم التتبع أول ما ينشحن. التوصيل خلال 6–10 أيام عمل.",
                 en: "We have your order and are getting it ready. Your payment receipt is on its way by email, and we'll send your tracking number as soon as it ships. Delivery takes 6–10 working days." },
  paidBtn:     { ar: "تمام",                     en: "OK" },
  demoNote:    {
    ar: "وضع تجريبي: لم يتم ربط متجر سلة بعد. راجع ملف README.md لخطوات الربط.",
    en: "Demo mode: no Salla store connected yet. See README.md for the wiring steps."
  }
};
