/* Absang demo shop: catalogue, quick view, cart drawer, checkout.
   Product frames are crops of the painted shop artwork (shop-hero, shop-2, shop-3).
   Nothing is sent to a server. */
(function () {
  "use strict";

  /* ---------- Data ---------- */

  const FREE_SHIPPING_FROM = 1500000;
  const SHIPPING_FEE = 90000;
  const STORAGE_KEY = "absang-cart-v2";
  const ART_PATH = "../../demos/photo/";

  const CATEGORY_LABEL = { serum: "سرم", cream: "کرم و ماسک", body: "لب و بدن", cleanser: "شوینده و میست", set: "ست هدیه" };
  const BADGE_LABEL = { new: "جدید", best: "پرفروش", gift: "هدیه" };

  /* Each product has its own realistic pack sizes (first = the listed price). `ml` keeps the
     cart key name for stored carts; for balms, butters and powders the unit is grams. */
  const UNIT_LABEL = { ml: "میلی‌لیتر", g: "گرم" };

  // art: crop of the painted shop artwork. cx/cy = focal point (0..1), z = zoom.
  const PRODUCTS = [
    { id: "p01", sizes: [30, 50], unit: "ml", name: "سرم نیاسینامید ۱۰٪", cat: "serum", price: 890000, order: 12, badge: "best", rating: 4.8, reviews: 214,
      art: { img: "shop-hero", cx: 0.165, cy: 0.56, z: 4.2 },
      blurb: "منافذ را یکدست‌تر و پوست را روشن‌تر نشان می‌دهد؛ بافتی آبکی که زود جذب می‌شود.",
      inci: "آب چشمه، نیاسینامید، زینک، عصاره‌ی بومادران" },
    { id: "p02", sizes: [30, 50], unit: "ml", name: "سرم هیالورونیک سه‌وزنه", cat: "serum", price: 760000, order: 11, badge: "new", rating: 4.7, reviews: 88,
      art: { img: "shop-2", cx: 0.6, cy: 0.42, z: 2.1 },
      blurb: "سه وزن مولکولی هیالورونیک برای آبرسانی سطحی و عمیق در یک قطره.",
      inci: "آب چشمه، هیالورونیک اسید، گلیسرین، عصاره‌ی آلوئه" },
    { id: "p03", sizes: [50, 100], unit: "ml", name: "کرم آبرسان روزانه SPF ۳۰", cat: "cream", price: 1150000, order: 9, rating: 4.6, reviews: 131,
      art: { img: "shop-3", cx: 0.69, cy: 0.8, z: 3.0 },
      blurb: "کرم روزانه با فیلتر معدنی که زیر آرایش سنگین نمی‌شود و رد سفید نمی‌گذارد.",
      inci: "آب چشمه، فیلتر معدنی، نیاسینامید، عصاره‌ی چای سبز" },
    { id: "p04", sizes: [150, 300], unit: "ml", name: "ژل شست‌وشوی گل‌محمدی", cat: "cleanser", price: 520000, order: 10, badge: "best", rating: 4.9, reviews: 302,
      art: { img: "shop-hero", cx: 0.275, cy: 0.36, z: 3.6 },
      blurb: "کف سبک بدون خشکی بعد از شست‌وشو؛ مناسب صبح و شب، با بوی ملایم گل‌محمدی.",
      inci: "آب چشمه، بتائین، گلیسرین، عرق گل‌محمدی" },
    { id: "p05", sizes: [50, 100], unit: "ml", name: "کرم سد دفاعی سرامید", cat: "cream", price: 1180000, order: 8, rating: 4.8, reviews: 176,
      art: { img: "shop-hero", cx: 0.4, cy: 0.58, z: 3.4 },
      blurb: "کرم غنی برای پوست خشک و حساس؛ سرامید و کره‌ی شیا لایه‌ی محافظ را تقویت می‌کند.",
      inci: "سرامید، کره‌ی شیا، اسکوالان، روغن زیتون" },
    { id: "p06", sizes: [50, 100], unit: "ml", name: "ماسک شبانه‌ی ترمیمی", cat: "cream", price: 1420000, order: 7, badge: "new", rating: 4.7, reviews: 64,
      art: { img: "shop-night" },
      blurb: "لایه‌ی ضخیم‌تر قبل از خواب؛ صبح پوست نرم و آرام‌تر است.",
      inci: "پپتید، پانتنول، اسکوالان، عصاره‌ی گل ختمی" },
    { id: "p07", sizes: [15], unit: "g", name: "بالم صورتی لب و گونه", cat: "body", price: 340000, order: 6, rating: 4.5, reviews: 97,
      art: { img: "shop-balm" },
      blurb: "یک بالم کوچک برای کیف دستی؛ لب و پوست خشک را در سرما نرم نگه می‌دارد.",
      inci: "موم زنبور، کره‌ی کاکائو، روغن بادام، عصاره‌ی گل‌سرخ" },
    { id: "p08", sizes: [15, 30], unit: "ml", name: "کرم دور چشم کافئین", cat: "cream", price: 980000, order: 5, rating: 4.4, reviews: 58,
      art: { img: "shop-eye" },
      blurb: "پف صبحگاهی و تیرگی دور چشم را کمتر نشان می‌دهد؛ بافتی سبک زیر کانسیلر.",
      inci: "کافئین، پپتید، نیاسینامید، عصاره‌ی خیار" },
    { id: "p09", sizes: [100, 200], unit: "g", name: "کره‌ی بدن شیا و بادام", cat: "body", price: 690000, order: 4, rating: 4.8, reviews: 143,
      art: { img: "shop-butter" },
      blurb: "کره‌ی غلیظ برای بعد از حمام؛ زانو و آرنج خشک را تا فردا نرم نگه می‌دارد.",
      inci: "کره‌ی شیا، روغن بادام شیرین، ویتامین E، گلیسرین" },
    { id: "p10", sizes: [100, 200], unit: "ml", name: "میست گلاب و آلوئه", cat: "cleanser", price: 450000, order: 3, rating: 4.6, reviews: 189,
      art: { img: "shop-mist" },
      blurb: "مه‌ی خنک برای میانه‌ی روز یا قبل از سرم؛ بوی ملایم گلاب کاشان.",
      inci: "گلاب، آلوئه‌ورا، گلیسرین، عصاره‌ی خیار" },
    { id: "p11", sizes: [1], unit: "set", name: "ست روتین سه‌مرحله‌ای", cat: "set", price: 2350000, order: 2, badge: "gift", rating: 4.9, reviews: 72,
      art: { img: "shop-hero", cx: 0.27, cy: 0.55, z: 2.45 },
      blurb: "ژل شست‌وشو، سرم نیاسینامید و کرم سرامید در جعبه‌ی هدیه؛ یک روتین کامل.",
      inci: "شامل سه محصول کامل؛ فهرست مواد هر کدام در صفحه‌ی خودش" },
    { id: "p12", sizes: [50], unit: "g", name: "ماسک زعفران و گلاب", cat: "cream", price: 870000, order: 1, badge: "new", rating: 4.7, reviews: 41,
      art: { img: "shop-saffron" },
      blurb: "ماسک پودری که با گلاب فعال می‌شود؛ ده دقیقه برای پوستی روشن‌تر و شاداب.",
      inci: "زعفران قائنات، خاک رس سفید، پودر جو، گلاب" },
  ];

  const ART_RATIO = { "shop-hero": 900 / 1600, "shop-2": 900 / 1200, "shop-3": 900 / 1200 };
  const BOX_RATIO = 4 / 3; // height / width of every product frame (3:4)

  /* ---------- Helpers ---------- */

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const nf = new Intl.NumberFormat("fa-IR");
  const fmt = (n) => nf.format(n);
  const toman = (n) => fmt(n) + " تومان";
  const productById = (id) => PRODUCTS.find((p) => p.id === id);
  const hasSize = (product, ml) => product.sizes.includes(ml);
  const sizeLabel = (product, ml) => product.unit === "set" ? "جعبه‌ی هدیه" : `${fmt(ml)} ${UNIT_LABEL[product.unit]}`;

  function priceFor(product, ml) {
    // larger packs cost less per millilitre/gram
    const factor = Math.pow(ml / product.sizes[0], 0.85);
    return Math.round((product.price * factor) / 1000) * 1000;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function normalizeDigits(value) {
    return value
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
      .replace(/[\s-]/g, "");
  }

  function reducedMotion() {
    return matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  /* ---------- Product art: crops of the painted artwork ---------- */

  const clamp01 = (v) => Math.min(1, Math.max(0, v));

  function artStyle(art) {
    // A photo of this one product fills the frame; the others are cut out of a picture of several.
    if (!art.z) return `--art:url("${ART_PATH}${art.img}.webp");--art-size:cover;--art-pos:50% 50%`;
    const r = ART_RATIO[art.img];
    const z = art.z;
    const px = clamp01((art.cx * z - 0.5) / (z - 1));
    const py = clamp01((art.cy * z * r - BOX_RATIO / 2) / (z * r - BOX_RATIO));
    return (
      `--art:url("${ART_PATH}${art.img}.webp");` +
      `--art-size:${(z * 100).toFixed(1)}% auto;` +
      `--art-pos:${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%`
    );
  }

  function artNode(p, className, label) {
    const node = el("span", className);
    node.setAttribute("style", artStyle(p.art));
    if (label) {
      node.setAttribute("role", "img");
      node.setAttribute("aria-label", label);
    } else {
      node.setAttribute("aria-hidden", "true");
    }
    return node;
  }

  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9Z"/></svg>';

  function ratingNode(p, className) {
    const node = el("span", className);
    node.innerHTML = STAR;
    node.append(
      el("strong", "num", nf.format(p.rating)),
      el("span", "num", `(${fmt(p.reviews)} نظر)`)
    );
    node.setAttribute("aria-label", `امتیاز ${nf.format(p.rating)} از ۵ از ${fmt(p.reviews)} نظر`);
    return node;
  }

  /* ---------- Catalogue ---------- */

  const state = { cat: "all", query: "", sort: "new" };
  const dom = {};

  function visibleProducts() {
    const q = state.query.trim();
    const norm = (t) => String(t).toLowerCase().replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/\u200c/g, " ");
    const items = PRODUCTS.filter((p) => {
      const inCat = state.cat === "all" || p.cat === state.cat;
      const inQuery = !q || norm(p.name + " " + p.blurb + " " + p.inci + " " + CATEGORY_LABEL[p.cat]).includes(norm(q));
      return inCat && inQuery;
    });
    const sorters = {
      new: (a, b) => b.order - a.order,
      asc: (a, b) => a.price - b.price,
      desc: (a, b) => b.price - a.price,
    };
    return items.sort(sorters[state.sort]);
  }

  function renderGrid() {
    const items = visibleProducts();
    dom.grid.replaceChildren(...items.map(productCard));
    dom.noResults.hidden = items.length > 0;
    dom.count.textContent = items.length ? `${fmt(items.length)} محصول` : "";
  }

  function productCard(p) {
    const li = el("li", "product");
    li.dataset.cat = p.cat;

    const media = el("div", "product__media");
    media.append(artNode(p, "product__art"));

    if (p.badge) media.append(el("span", `badge badge--${p.badge}`, BADGE_LABEL[p.badge]));

    const open = el("button", "product__open");
    open.type = "button";
    open.dataset.open = p.id;
    open.setAttribute("aria-label", `نگاه سریع: ${p.name}`);
    open.innerHTML = '<span class="product__peek" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/></svg>نگاه سریع</span>';
    media.append(open);

    const add = el("button", "product__add");
    add.type = "button";
    add.dataset.add = p.id;
    add.setAttribute("aria-label", `افزودن ${p.name} به سبد`);
    add.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span class="product__add-text">افزودن به سبد</span>';
    media.append(add);

    const info = el("div", "product__info");
    const top = el("div", "product__top");
    top.append(el("span", "product__cat", CATEGORY_LABEL[p.cat]), ratingNode(p, "rating"));
    const name = el("h3", "product__name", p.name);
    const price = el("p", "product__price num");
    price.append(el("span", "product__from", p.sizes.length > 1 ? "از " : ""), el("strong", null, toman(priceFor(p, p.sizes[0]))));
    info.append(top, name, price);

    li.append(media, info);
    return li;
  }

  function flashAdded(btn) {
    btn.classList.add("is-added");
    const text = btn.querySelector(".product__add-text");
    const prev = text.textContent;
    text.textContent = "به سبد اضافه شد";
    btn.querySelector("svg").innerHTML = '<path d="m5 12.5 4.5 4.5L19 7.5"/>';
    clearTimeout(btn._t);
    btn._t = setTimeout(() => {
      btn.classList.remove("is-added");
      text.textContent = prev;
      btn.querySelector("svg").innerHTML = '<path d="M12 5v14M5 12h14"/>';
    }, 1600);
  }

  function bindCatalogue() {
    dom.grid = $("#grid");
    dom.count = $("#result-count");
    dom.noResults = $("#no-results");

    $$("#chips .chip").forEach((chip) => {
      chip.addEventListener("click", () => setCategory(chip.dataset.cat));
    });
    $("#q").addEventListener("input", (e) => {
      state.query = e.target.value;
      renderGrid();
    });
    $("#sort").addEventListener("change", (e) => {
      state.sort = e.target.value;
      renderGrid();
    });
    $("#reset-filters").addEventListener("click", () => {
      state.query = "";
      state.sort = "new";
      $("#q").value = "";
      $("#sort").value = "new";
      setCategory("all");
      $("#q").focus();
    });
    dom.grid.addEventListener("click", (e) => {
      const add = e.target.closest("[data-add]");
      if (add) {
        const p = productById(add.dataset.add);
        addToCart(p.id, p.sizes[0]);
        flashAdded(add);
        bumpCart();
        if (window.toast) window.toast(`«${p.name}» به سبد اضافه شد`);
        return;
      }
      const btn = e.target.closest("[data-open]");
      if (btn) openQuickView(btn.dataset.open, btn);
    });
    $$("[data-jump-cat]").forEach((link) => {
      link.addEventListener("click", () => setCategory(link.dataset.jumpCat));
    });
    $$("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setCategory(btn.dataset.jump);
        $("#shelf").scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" });
      });
    });
  }

  function setCategory(cat) {
    state.cat = cat;
    $$("#chips .chip").forEach((c) => {
      const on = c.dataset.cat === cat;
      c.setAttribute("aria-pressed", String(on));
      const row = c.parentElement;
      if (on && row.scrollWidth > row.clientWidth) row.scrollBy({ left: c.getBoundingClientRect().left + c.offsetWidth / 2 - row.getBoundingClientRect().left - row.clientWidth / 2, behavior: "smooth" });
    });
    renderGrid();
  }

  /* ---------- Dialog helpers ---------- */

  const openers = new WeakMap();

  function showDialog(dialog, opener) {
    openers.set(dialog, opener || document.activeElement);
    document.documentElement.classList.add("modal-open");
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }

  function closeDialog(dialog) {
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  }

  function bindDialog(dialog) {
    dialog.addEventListener("close", () => {
      document.documentElement.classList.remove("modal-open");
      const opener = openers.get(dialog);
      if (opener && document.contains(opener)) opener.focus();
    });
    // Click on the backdrop (the dialog element itself) closes it.
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) closeDialog(dialog);
    });
    $$("[data-close]", dialog).forEach((b) => b.addEventListener("click", () => closeDialog(dialog)));
  }

  /* ---------- Quick view ---------- */

  const qv = { product: null, ml: 0 };

  function openQuickView(id, opener) {
    const p = productById(id);
    if (!p) return;
    qv.product = p;
    qv.ml = p.sizes[0];

    $("#qv-cat").textContent = CATEGORY_LABEL[p.cat];
    $("#qv-title").textContent = p.name;
    $("#qv-blurb").textContent = p.blurb;
    $("#qv-inci").textContent = p.inci;
    $("#qv-rating").replaceChildren(ratingNode(p, "rating rating--lg"));
    $("#qv-art").replaceChildren(artNode(p, "qv__img", `عکس ${p.name}`));
    if (p.badge) $("#qv-art").append(el("span", `badge badge--${p.badge}`, BADGE_LABEL[p.badge]));

    const sizes = $("#qv-sizes");
    sizes.closest(".options").hidden = p.unit === "set";
    sizes.replaceChildren(
      ...p.sizes.map((ml, i) => {
        const label = el("label", "size");
        const input = document.createElement("input");
        input.type = "radio";
        input.name = "size";
        input.value = String(ml);
        input.checked = i === 0;
        label.append(input, el("span", "size__text num", sizeLabel(p, ml)));
        return label;
      })
    );

    updateQuickView();
    showDialog($("#qv"), opener);
  }

  function updateQuickView() {
    $("#qv-price").textContent = toman(priceFor(qv.product, qv.ml));
  }

  function bindQuickView() {
    const dialog = $("#qv");
    bindDialog(dialog);
    $("#qv-form").addEventListener("change", (e) => {
      if (e.target.name === "size") qv.ml = Number(e.target.value);
      updateQuickView();
    });
    $("#qv-form").addEventListener("submit", (e) => {
      e.preventDefault();
      addToCart(qv.product.id, qv.ml);
      closeDialog(dialog);
      bumpCart();
      if (window.toast) window.toast(`«${qv.product.name}» به سبد اضافه شد`);
    });
  }

  function bumpCart() {
    const btn = $("#open-cart");
    btn.classList.remove("is-bumped");
    void btn.offsetWidth;
    btn.classList.add("is-bumped");
  }

  /* ---------- Cart ---------- */

  let cart = loadCart();

  function loadCart() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(raw)
        ? raw.filter((l) => productById(l.id) && hasSize(productById(l.id), l.ml) && l.qty > 0)
        : [];
    } catch (err) {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch (err) {
      /* storage unavailable: the cart still works for this visit */
    }
  }

  const lineKey = (l) => `${l.id}|${l.ml}`;
  const lineTotal = (l) => priceFor(productById(l.id), l.ml) * l.qty;
  const subtotal = () => cart.reduce((sum, l) => sum + lineTotal(l), 0);
  const itemCount = () => cart.reduce((sum, l) => sum + l.qty, 0);
  const shippingFee = () => (cart.length === 0 || subtotal() >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE);

  function addToCart(id, ml) {
    const existing = cart.find((l) => lineKey(l) === `${id}|${ml}`);
    if (existing) existing.qty = Math.min(existing.qty + 1, 9);
    else cart.push({ id, ml, qty: 1 });
    cartChanged();
  }

  function changeQty(key, delta) {
    const line = cart.find((l) => lineKey(l) === key);
    if (!line) return;
    line.qty = Math.min(9, line.qty + delta);
    if (line.qty <= 0) cart = cart.filter((l) => l !== line);
    cartChanged();
  }

  function removeLine(key) {
    cart = cart.filter((l) => lineKey(l) !== key);
    cartChanged();
  }

  function cartChanged() {
    saveCart();
    renderCart();
  }

  function renderCart() {
    const count = itemCount();
    $("#cart-count").textContent = fmt(count);
    $("#cart-count").hidden = count === 0;
    $("#cart-live").textContent = count ? `${fmt(count)} کالا در سبد` : "سبد خالی است";

    const empty = cart.length === 0;
    $("#cart-empty").hidden = !empty;
    $("#cart-foot").hidden = empty;
    $("#ship").hidden = empty;
    $("#cart-list").replaceChildren(...cart.map(cartLine));

    const sub = subtotal();
    const missing = FREE_SHIPPING_FROM - sub;
    $("#ship-text").textContent = missing > 0
      ? `${toman(missing)} دیگر تا ارسال رایگان`
      : "ارسال سفارش شما رایگان است";
    $("#ship-bar").style.width = Math.min(100, (sub / FREE_SHIPPING_FROM) * 100) + "%";
    $("#subtotal").textContent = toman(sub);
    $("#shipping-fee").textContent = shippingFee() === 0 ? "رایگان" : toman(shippingFee());
    $("#pay-total").textContent = toman(sub + shippingFee());
  }

  function cartLine(l) {
    const p = productById(l.id);
    const key = lineKey(l);
    const li = el("li", "line");

    const art = artNode(p, "line__art");

    const info = el("div", "line__info");
    info.append(
      el("p", "line__name", p.name),
      el("p", "line__meta num", sizeLabel(p, l.ml))
    );

    const qty = el("div", "qty");
    qty.setAttribute("role", "group");
    qty.setAttribute("aria-label", `تعداد ${p.name}`);
    const minus = el("button", "qty__btn");
    minus.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>';
    minus.type = "button";
    minus.setAttribute("aria-label", "کم کردن یک عدد");
    minus.addEventListener("click", () => changeQty(key, -1));
    const value = el("span", "qty__value num", fmt(l.qty));
    const plus = el("button", "qty__btn");
    plus.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg>';
    plus.type = "button";
    plus.setAttribute("aria-label", "اضافه کردن یک عدد");
    plus.disabled = l.qty >= 9;
    plus.addEventListener("click", () => changeQty(key, 1));
    qty.append(minus, value, plus);

    const remove = el("button", "line__remove", "حذف");
    remove.type = "button";
    remove.setAttribute("aria-label", `حذف ${p.name} از سبد`);
    remove.addEventListener("click", () => removeLine(key));

    const foot = el("div", "line__foot");
    foot.append(qty, el("p", "line__price num", toman(lineTotal(l))), remove);
    info.append(foot);

    li.append(art, info);
    return li;
  }

  /* ---------- Drawer views ---------- */

  function showView(name) {
    ["cart", "checkout", "done"].forEach((v) => {
      $("#" + (v === "cart" ? "view-cart" : v === "checkout" ? "checkout" : "view-done")).hidden = v !== name;
    });
    const focusTarget = { cart: "#cart-title", checkout: "#checkout-title", done: "#done-title" }[name];
    $(focusTarget).focus();
    $("#cart").scrollTop = 0;
  }

  /* ---------- Checkout ---------- */

  function setFieldError(field, message) {
    const wrap = $(`[data-field="${field}"]`);
    const input = $("input, textarea", wrap);
    $(".field__error", wrap).textContent = message;
    if (message) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
    return input;
  }

  function validateCheckout() {
    const name = $("#f-name").value.trim();
    const phone = normalizeDigits($("#f-phone").value);
    const address = $("#f-address").value.trim();
    const checks = [
      ["name", name.length >= 5 && name.includes(" "), "نام و نام خانوادگی را کامل بنویسید."],
      ["phone", /^09\d{9}$/.test(phone), "شماره‌ی موبایل باید با ۰۹ شروع شود و ۱۱ رقم باشد."],
      ["address", address.length >= 15, "نشانی را با شهر، خیابان و پلاک بنویسید."],
    ];
    let first = null;
    checks.forEach(([field, ok, message]) => {
      const input = setFieldError(field, ok ? "" : message);
      if (!ok && !first) first = input;
    });
    if (first) first.focus();
    return !first;
  }

  function submitOrder(e) {
    e.preventDefault();
    if (!validateCheckout()) return;
    const total = subtotal() + shippingFee();
    const code = "آب-" + fmt(Math.floor(10000 + Math.random() * 90000)).replace(/[٬,\s]/g, "");
    $("#done-text").textContent =
      `${$("#f-name").value.trim()} عزیز، سفارش ${code} به مبلغ ${toman(total)} ثبت شد. ` +
      "این یک فروشگاه نمایشی است؛ کالایی ارسال نمی‌شود.";
    cart = [];
    cartChanged();
    $("#checkout").reset();
    showView("done");
    if (window.toast) window.toast("سفارش نمایشی ثبت شد");
  }

  function bindCart() {
    const dialog = $("#cart");
    bindDialog(dialog);
    $("#open-cart").addEventListener("click", (e) => {
      showView("cart");
      showDialog(dialog, e.currentTarget);
      $("#cart-title").focus();
    });
    $("#go-checkout").addEventListener("click", () => showView("checkout"));
    $("#back-to-cart").addEventListener("click", () => showView("cart"));
    $("#checkout").addEventListener("submit", submitOrder);
    $("#done-close").addEventListener("click", () => closeDialog(dialog));
    $("#empty-action").addEventListener("click", () => {
      closeDialog(dialog);
      $("#shelf").scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" });
    });
    const phone = $("#f-phone");
    phone.addEventListener("input", () => {
      const next = phone.value.replace(/[0-9]/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
      if (next !== phone.value) {
        const pos = phone.selectionStart;
        phone.value = next;
        phone.setSelectionRange(pos, pos);
      }
    });
    ["name", "phone", "address"].forEach((field) => {
      const input = $(`[data-field="${field}"] input, [data-field="${field}"] textarea`);
      input.addEventListener("input", () => setFieldError(field, ""));
    });
  }

  /* ---------- Newsletter ---------- */

  function bindNewsletter() {
    const form = $("#newsletter");
    if (!form) return;
    const input = $("#nl-email");
    const msg = $("#nl-msg");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const value = input.value.trim();
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
      form.classList.toggle("is-error", !ok);
      form.classList.toggle("is-done", ok);
      if (!ok) {
        input.setAttribute("aria-invalid", "true");
        msg.textContent = "نشانی ایمیل درست به نظر نمی‌رسد؛ لطفاً دوباره بررسی کنید.";
        input.focus();
        return;
      }
      input.removeAttribute("aria-invalid");
      msg.textContent = "عضو شدید! کد تخفیف ده درصدی به‌زودی به ایمیلتان می‌رسد (نمایشی).";
      input.value = "";
    });
    input.addEventListener("input", () => {
      form.classList.remove("is-error");
      input.removeAttribute("aria-invalid");
      if (!form.classList.contains("is-done")) msg.textContent = "";
    });
  }

  /* ---------- Look 1: three products in 3D on a stone, one on stage at a time ---------- */

  const STAGE = [
    { id: "p01", label: "سرم" },
    { id: "p05", label: "کرم" },
    { id: "p04", label: "شوینده" },
  ];

  function bindStage() {
    const pick = $("#pick"), box = $("#stage");
    const { smooth } = window.solid;
    let now = 0, since = 0;
    const glass = { rough: 0.05, alpha: 0.93 };
    const groups = STAGE.map(() => ({ at: [0, 0, 0], turn: [0, 0, 0], size: 1 }));
    const [serum, cream, wash] = groups;
    const parts = [
      // The stones.
      { lathe: smooth([[0, 0.02], [1.5, 0], [1.95, -0.2], [1.8, -0.5], [0.9, -0.62], [0, -0.62]]), color: "#d9b697", rough: 0.95, size: [1, 1, 0.8] },
      { lathe: smooth([[0, 0.02], [1.8, 0], [2.6, -0.3], [2.4, -0.75], [1.2, -0.9], [0, -0.9]]), color: "#b98d6f", rough: 1, at: [0.35, -0.58, -0.1], size: [1, 1, 0.8] },
      // Serum: amber glass, a collar and the rubber of the dropper.
      { in: serum, lathe: [[0, 0.02], [0.62, 0.02], [0.68, 0.08], [0.68, 1.5], ...smooth([[0.68, 1.5], [0.6, 1.72], [0.3, 1.86], [0.27, 2]])], color: "#a4501a", ...glass },
      { in: serum, lathe: [[0.33, 1.94], [0.35, 1.96], [0.35, 2.34], [0.32, 2.38], [0, 2.38]], color: "#e8c08e", rough: 0.22, metal: 0.9 },
      { in: serum, lathe: smooth([[0.2, 2.36], [0.23, 2.55], [0.2, 2.9], [0.1, 3.02], [0, 3.04]]), color: "#2b2320", rough: 0.55 },
      { in: serum, lathe: [[0.688, 0.42], [0.69, 0.42], [0.69, 1.2], [0.688, 1.2]], color: "#f6ead9", rough: 0.8, band: [0.72, 0.78], tint: "#a4501a" },
      // Cream jar with its lid leaning beside it.
      { in: cream, lathe: [[0, 0.02], [0.95, 0.02], [1.02, 0.1], [1.02, 0.86], [0.96, 0.94], [0.86, 0.94], [0.86, 0.84]], color: "#f0d9cf", rough: 0.16 },
      { in: cream, lathe: smooth([[0.88, 0.86], [0.66, 0.96], [0.42, 0.9], [0.2, 1.12], [0.06, 1.2], [0, 1.27]]), color: "#fff8ee", rough: 0.5 },
      { in: cream, lathe: [[0, 0], [0.98, 0], [1.04, 0.05], [1.04, 0.34], [0.98, 0.4], [0, 0.4]], color: "#e3b07b", rough: 0.2, metal: 0.9, at: [1.2, 0.86, 0.35], turn: [0.1, 0, 1.12] },
      // Cleanser: a tall pump bottle.
      { in: wash, lathe: [[0, 0.02], [0.66, 0.02], [0.74, 0.1], ...smooth([[0.74, 1.9], [0.7, 2.1], [0.4, 2.26], [0.24, 2.3], [0.24, 2.42]])], color: "#e39b94", rough: 0.14 },
      { in: wash, lathe: [[0.3, 2.36], [0.3, 2.6], [0.12, 2.62], [0.12, 2.92], [0.24, 2.94], [0.24, 3.06], [0, 3.08]], color: "#fbf1ea", rough: 0.3 },
      { in: wash, tube: [[0, 3, 0], [0.34, 3.01, 0], [0.56, 2.96, 0], [0.62, 2.86, 0]], r: 0.065, color: "#fbf1ea", rough: 0.3 },
      { in: wash, lathe: [[0.746, 0.5], [0.75, 0.5], [0.75, 1.5], [0.746, 1.5]], color: "#fff3ee", rough: 0.8, band: [0.86, 0.92], tint: "#c9574f" },
    ];
    // Pebbles and drops floating around.
    for (let i = 0; i < 9; i++) parts.push({ lathe: smooth([[0, -0.1], [0.09, -0.06], [0.11, 0.02], [0.06, 0.09], [0, 0.11]]), color: "#fff3e6", rough: 0.02, alpha: 0.35, size: 0.7 + (i % 3) * 0.5, drop: i });
    const out = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 4);
    const stage = window.solid(box, {
      parts, eye: [0, 2.2, 9], look: [0, 1.05, 0], sky: "#fff0e2", floor: "#b77a5c", key: "#ffe9cf", shadows: [[0.3, -1.44, 0, 4.2, 0.35], [0, 0.03, 0, 1.2, 0.3]],
      fit(s, w, h) { const wide = w / h > 1.1; s.zoom = wide ? 2.9 : Math.min(2.7, 3.4 * (w / h)); s.shift = wide ? [-0.44, -0.02] : [0, -0.42]; },
      frame(t, s) {
        since = since || t;
        const p = s.still ? 1 : out((t - since) / 1.3);
        groups.forEach((g, i) => {
          const on = i === now, leaving = i === (now + groups.length - 1) % groups.length && !on;
          g.size = on ? 0.2 + 0.8 * p : leaving ? Math.max(0.001, 1 - p * 1.6) : 0.001;
          g.at = [0, on ? (1 - p) * 2.4 : 0, 0];
          g.turn = [0, (s.spin || 0) + t * 0.35 + (on ? (1 - p) * 5 : 0) + s.x * 0.6, on ? (1 - p) * 0.5 : 0];
        });
        s.eye = [s.x * 1.1, 2.2 - s.y * 0.8, 9];
        for (const d of parts) if (d.drop !== undefined) { const a = d.drop * 2.4 + t * 0.12; d.at = [Math.cos(a) * (2.2 + (d.drop % 3) * 0.4), 0.5 + ((d.drop * 0.61 + t * 0.07) % 1) * 3.2, Math.sin(a) * 1.4]; }
      },
    });
    const show = (i) => {
      now = i; since = 0;
      $$("button", pick).forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
      const p = productById(STAGE[i].id);
      $("#pick-name").textContent = p.name;
      $("#pick-price").textContent = toman(p.price);
      if (stage && stage.still) stage.draw();
    };
    const tabs = el("div", "pick__tabs");
    STAGE.forEach((item, i) => { const b = el("button", null, item.label); b.type = "button"; b.addEventListener("click", () => { clearInterval(tour); show(i); }); tabs.append(b); });
    const info = el("p", "pick__info"), name = el("strong"), price = el("span", "num");
    name.id = "pick-name"; price.id = "pick-price"; info.append(name, price);
    const add = el("button", "btn btn--solid", "افزودن به سبد");
    add.type = "button";
    add.addEventListener("click", () => { const p = productById(STAGE[now].id); addToCart(p.id, p.sizes[0]); bumpCart(); if (window.toast) window.toast(`«${p.name}» به سبد اضافه شد`); });
    pick.append(tabs, info, add);
    const tour = stage && !stage.still ? setInterval(() => { if (!document.hidden && scrollY < innerHeight / 2) show((now + 1) % STAGE.length); }, 6500) : 0;
    show(0);
  }

  /* ---------- Look 2: a shelf that is pulled sideways ---------- */

  function bindRail() {
    const rail = $("#rail");
    PRODUCTS.forEach((p) => rail.append(productCard(p)));
    rail.querySelectorAll(".product").forEach((card) => { const box = el("div", "product"); box.dataset.cat = card.dataset.cat; const h = card.querySelector("h3"); h.replaceWith(el("p", h.className, h.textContent)); box.append(...card.childNodes); card.replaceWith(box); });
    let from = null, start = 0, moved = false;
    rail.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") { from = e.clientX; start = rail.scrollLeft; moved = false; } });
    addEventListener("pointermove", (e) => { if (from === null) return; if (Math.abs(e.clientX - from) > 5) { moved = true; rail.classList.add("is-held"); } rail.scrollLeft = start - (e.clientX - from); });
    addEventListener("pointerup", () => { from = null; rail.classList.remove("is-held"); });
    rail.addEventListener("click", (e) => {
      if (moved) return;
      const add = e.target.closest("[data-add]"), open = e.target.closest("[data-open]");
      if (add) { const p = productById(add.dataset.add); addToCart(p.id, p.sizes[0]); flashAdded(add); bumpCart(); if (window.toast) window.toast(`«${p.name}» به سبد اضافه شد`); }
      else if (open) openQuickView(open.dataset.open, open);
    });
    // It drifts by itself until someone touches it.
    if (reducedMotion()) return;
    let going = true, seen = true, at = 0;
    const pace = getComputedStyle(rail).direction === "rtl" ? -0.6 : 0.6;
    for (const n of ["pointerdown", "pointerenter", "touchstart", "focusin", "wheel"]) rail.addEventListener(n, () => { going = false; }, { passive: true });
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && going) requestAnimationFrame(drift); }).observe(rail);
    function drift() { if (!going || !seen) return; at += pace; rail.scrollLeft = at; requestAnimationFrame(drift); }
  }

  /* ---------- Init ---------- */

  function bindNavEscape() {
    const toggle = $("[data-nav-toggle]");
    const nav = $("#site-nav");
    if (!toggle || !nav) return;
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.hasAttribute("data-open")) {
        toggle.click();
        toggle.focus();
      }
    });
  }

  function init() {
    bindNavEscape();
    bindNewsletter();
    bindCatalogue();
    bindQuickView();
    bindCart();
    renderGrid();
    renderCart();
    if (document.documentElement.dataset.look === "1") bindStage();
    if (document.documentElement.dataset.look === "2") bindRail();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
