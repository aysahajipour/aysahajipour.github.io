/* ترنج: a menu to flick through, a tray, a seating map and a live order. Everything happens in the page; no network calls. */
(function () {
  "use strict";
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const TOONS = "../../toons/";
  const FOOD = TOONS + "food/";
  const n = window.fa.num;
  const calm = matchMedia("(prefers-reduced-motion:reduce)");

  /* ---------- Menu ---------- */
  const CATS = [["main", "غذای اصلی"], ["start", "پیش‌غذا"], ["sweet", "دسر"], ["drink", "نوشیدنی"]];
  // a, b: colours of the stage behind the dish. pair: what the chef suggests next to it.
  const DISHES = [
    { id: "kebab", cat: "main", name: "چلوکباب ترنج", desc: "کوبیده و برگ روی زغال، پلوی زعفرانی و گوجه‌ی کبابی.", price: 920000, a: "#ff7ac3", b: "#7c4dff", line: "این یکی امضای من است. سبیلم را هم با همین پُز می‌دهم!", pair: "doogh" },
    { id: "fesenjan", cat: "main", name: "فسنجان گیلانی", desc: "مرغ در سس گردو و رب انار، با دانه‌ی انار تازه.", price: 520000, a: "#b794ff", b: "#d13a8e", line: "چهار ساعت آرام پخته. گردو عجله دوست ندارد.", pair: "salad" },
    { id: "tahchin", cat: "main", name: "ته‌چین مرغ", desc: "برنج زعفرانی، ماست و مرغ؛ طلایی و ترد.", price: 460000, a: "#8ea2ff", b: "#7c4dff", line: "صدای تردی‌اش را از آن سر سالن می‌شنوی.", pair: "doogh" },
    { id: "kashk", cat: "start", name: "کشک بادمجان", desc: "بادمجان کبابی، کشک محلی، نعناداغ و گردو.", price: 285000, a: "#c77dff", b: "#4c63ff", line: "با نان داغ بخور. قاشق ممنوع!", pair: "tea" },
    { id: "salad", cat: "start", name: "سالاد شیرازی", desc: "خیار و گوجه‌ی ریز، پیاز و آب‌غوره.", price: 165000, a: "#6ff2c0", b: "#2f8fe0", line: "ریز خرد کرده‌ام. خیلی ریز. مچم درد گرفت.", pair: "kebab" },
    { id: "icecream", cat: "sweet", name: "بستنی زعفرانی", desc: "شیر محلی، زعفران قائنات، خامه و پسته.", price: 195000, a: "#ff9ed4", b: "#5b6bff", line: "برای دسر همیشه جا هست. این قانون آشپزخانه است.", pair: "faloodeh" },
    { id: "faloodeh", cat: "sweet", name: "فالوده‌ی شیرازی", desc: "رشته‌های یخ‌زده، شربت گل‌سرخ و لیموی تازه.", price: 175000, a: "#5ad7ff", b: "#7c4dff", line: "لیمو را خودت بچکان، لذتش به همان است.", pair: "icecream" },
    { id: "doogh", cat: "drink", name: "دوغ محلی", desc: "با نعنای تازه و گل‌محمدی.", price: 75000, a: "#8ea2ff", b: "#1fa9d6", line: "بعد از کباب، فقط دوغ. بحث هم نکن.", pair: "kebab" },
    { id: "tea", cat: "drink", name: "چای زغالی", desc: "چای لاهیجان، نبات زعفرانی و یک تکه گز.", price: 85000, a: "#b794ff", b: "#3d6bff", line: "سماور از صبح روشن است. بنشین، عجله نکن.", pair: "icecream" }
  ];
  const byId = Object.fromEntries(DISHES.map((d) => [d.id, d]));
  const pic = (d) => FOOD + d.id + ".webp";

  const stage = $("[data-stage]"), reel = $("[data-reel]"), say = $("[data-say]"), chef = $("[data-chef]");
  const line = $("[data-line]"), pairBtn = $("[data-pair]"), addBtn = $("[data-add]");
  let current = -1;

  DISHES.forEach((d, i) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "plate";
    card.tabIndex = -1;
    card.setAttribute("aria-label", d.name);
    card.innerHTML = '<img src="' + pic(d) + '" alt="" width="640" height="640"' + (i > 1 ? ' loading="lazy"' : "") + ">";
    // The plate in the middle goes on the tray; its neighbours come to the middle.
    card.addEventListener("click", () => (i === current ? add(d) : goTo(i)));
    reel.append(card);
  });
  const plates = $$(".plate", reel);
  CATS.forEach(([id, label]) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.dataset.cat = id; b.textContent = label;
    b.addEventListener("click", () => goTo(DISHES.findIndex((d) => d.cat === id)));
    $("[data-cats]").append(b);
  });

  function goTo(i) {
    const to = plates[Math.max(0, Math.min(plates.length - 1, i))];
    const delta = to.offsetLeft + to.offsetWidth / 2 - (reel.scrollLeft + reel.clientWidth / 2);
    reel.scrollBy({ left: delta, behavior: calm.matches ? "auto" : "smooth" });
  }
  function talk(text, pair) {
    line.textContent = text;
    pairBtn.hidden = !pair;
    if (pair) { pairBtn.textContent = "+ " + pair.name; pairBtn.dataset.id = pair.id; }
    replay($("[data-bubble]"), "pop");
  }
  function replay(node, cls) { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); }

  function show(i) {
    if (i === current) return;
    current = i;
    const d = DISHES[i];
    stage.style.setProperty("--a", d.a);
    stage.style.setProperty("--b", d.b);
    $("[data-name]").textContent = d.name;
    $("[data-desc]").textContent = d.desc;
    $("[data-price]").textContent = window.fa.toman(d.price);
    plates.forEach((p, k) => p.classList.toggle("is-on", k === i));
    $$(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.cat === d.cat)));
    $("[data-prev]").disabled = i === 0;
    $("[data-next]").disabled = i === DISHES.length - 1;
    replay(say, "swap");
    talk(d.line);
  }
  let queued = false;
  function paint() {
    queued = false;
    const mid = reel.getBoundingClientRect().left + reel.clientWidth / 2;
    let best = 0, near = Infinity;
    // Read everything first, then write, so scrolling stays smooth.
    const offsets = plates.map((p) => (p.getBoundingClientRect().left + p.offsetWidth / 2 - mid) / p.offsetWidth);
    offsets.forEach((o, i) => {
      if (Math.abs(o) < near) { near = Math.abs(o); best = i; }
      plates[i].style.setProperty("--p", Math.max(-1.6, Math.min(1.6, o)).toFixed(3));
    });
    show(best);
  }
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  reel.addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  $("[data-prev]").addEventListener("click", () => goTo(current - 1));
  $("[data-next]").addEventListener("click", () => goTo(current + 1));
  stage.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") goTo(current + 1);
    if (e.key === "ArrowRight") goTo(current - 1);
  });

  /* ---------- Tray ---------- */
  const tray = new Map();
  let mode = "bike";
  const FEE = 45000;
  const count = () => [...tray.values()].reduce((s, q) => s + q, 0);
  const sum = () => [...tray].reduce((s, [id, q]) => s + byId[id].price * q, 0);

  function fly(d) {
    const to = $("[data-tray-open]").getBoundingClientRect(), from = plates[DISHES.indexOf(d)].getBoundingClientRect();
    if (calm.matches || from.right < 0 || from.left > innerWidth) return;
    const ghost = document.createElement("div");
    ghost.className = "ghost";
    ghost.style.cssText = "left:" + from.left + "px;top:" + from.top + "px;width:" + from.width + "px";
    ghost.innerHTML = '<img src="' + pic(d) + '" alt="">';
    document.body.append(ghost);
    const x = to.left + to.width / 2 - from.left - from.width / 2, y = to.top + to.height / 2 - from.top - from.height / 2;
    ghost.animate([{ transform: "none" }, { transform: "translateX(" + x + "px)" }], { duration: 620, easing: "cubic-bezier(.4,0,.7,1)", fill: "forwards" });
    ghost.firstChild.animate([{ transform: "none" }, { transform: "translateY(-50px) scale(.8) rotate(-20deg)", offset: 0.3 }, { transform: "translateY(" + y + "px) scale(.08) rotate(-200deg)" }], { duration: 620, easing: "cubic-bezier(.5,0,.8,.6)", fill: "forwards" })
      .finished.then(() => { ghost.remove(); replay($("[data-tray-open]"), "bump"); }, () => ghost.remove());
  }
  const YUM = ["به‌به، سلیقه!", "رفت روی آتش!", "همین را می‌خواستم بگویم!", "دست گذاشتی روی خوبش!"];
  function add(d) {
    fly(d);
    tray.set(d.id, (tray.get(d.id) || 0) + 1);
    replay(chef, "hop");
    const pair = byId[d.pair];
    if (!tray.has(pair.id)) talk(YUM[count() % YUM.length] + " کنارش این هم می‌چسبد:", pair);
    else talk(YUM[count() % YUM.length]);
    renderTray();
  }
  addBtn.addEventListener("click", () => add(DISHES[current]));
  pairBtn.addEventListener("click", () => {
    const d = byId[pairBtn.dataset.id];
    goTo(DISHES.indexOf(d));
    add(d);
  });

  const box = $("[data-tray]"), lines = $("[data-lines]");
  const MODES = [["bike", "با پیک"], ["table", "سر میز"]];
  segment($("[data-modes]"), MODES, () => mode, (v) => { mode = v; renderTray(); });

  function renderTray() {
    const c = count();
    $$("[data-count]").forEach((el) => { el.textContent = n(c); el.parentElement.classList.toggle("has", c > 0); });
    $("[data-bar]").hidden = !c;
    document.body.classList.toggle("has-tray", c > 0);
    $("[data-bar-sum]").textContent = n(c) + " قلم، " + window.fa.toman(sum());
    $("[data-bar-pics]").innerHTML = [...tray.keys()].slice(-3).map((id) => '<img src="' + pic(byId[id]) + '" alt="">').join("");
    $("[data-empty]").hidden = c > 0;
    $("[data-foot]").hidden = !c;
    $("[data-fee-row]").hidden = mode !== "bike";
    $("[data-fee]").textContent = window.fa.toman(FEE);
    $("[data-total]").textContent = window.fa.toman(sum() + (mode === "bike" ? FEE : 0));
    const focus = document.activeElement && document.activeElement.dataset.key;
    lines.replaceChildren(...[...tray].map(([id, q]) => {
      const d = byId[id], li = document.createElement("li");
      li.innerHTML = '<img src="' + pic(d) + '" alt="" width="64" height="64"><div><strong></strong><span></span></div>' +
        '<div class="step"><button type="button" data-key="' + id + '+" aria-label="یکی بیشتر">+</button><output></output><button type="button" data-key="' + id + '-" aria-label="یکی کمتر">−</button></div>';
      $("strong", li).textContent = d.name;
      $("span", li).textContent = window.fa.toman(d.price * q);
      $("output", li).textContent = n(q);
      const [more, less] = $$("button", li);
      more.addEventListener("click", () => { tray.set(id, q + 1); renderTray(); });
      less.addEventListener("click", () => { if (q > 1) tray.set(id, q - 1); else tray.delete(id); renderTray(); });
      return li;
    }));
    if (focus) { const again = $('[data-key="' + focus + '"]', lines); if (again) again.focus(); else $("[data-close]", box).focus(); }
  }
  $$("[data-tray-open]").forEach((b) => b.addEventListener("click", () => { renderTray(); box.showModal(); }));
  $$("dialog").forEach((d) => {
    $("[data-close]", d).addEventListener("click", () => d.close());
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  });

  /* A row of choices that behaves like radio buttons. */
  function segment(root, items, get, set) {
    root.replaceChildren(...items.map(([value, label]) => {
      const b = document.createElement("button");
      b.type = "button"; b.setAttribute("role", "radio"); b.dataset.value = value; b.textContent = label;
      b.addEventListener("click", () => { set(value); mark(); });
      return b;
    }));
    root.addEventListener("keydown", (e) => {
      const step = { ArrowLeft: 1, ArrowDown: 1, ArrowRight: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault(); e.stopPropagation();
      const all = $$("button", root), next = all[(all.indexOf(document.activeElement) + step + all.length) % all.length];
      next.focus(); next.click();
    });
    function mark() { $$("button", root).forEach((b) => { const on = b.dataset.value === String(get()); b.setAttribute("aria-checked", String(on)); b.tabIndex = on ? 0 : -1; }); }
    mark();
  }

  /* ---------- Live order ---------- */
  const live = $("[data-live]");
  const act = { cook: TOONS + "chef-cook.webp", go: TOONS + "courier.webp", done: TOONS + "chef-bell.webp", serve: TOONS + "restaurant-0.webp" };
  const PLAN = {
    bike: [["آشپز دست‌به‌کار شد", "بویش تا سر خیابان رفته.", "cook"], ["پیک راه افتاد", "سینی‌ات سوار موتور است و محکم بسته شده.", "go"], ["زنگ در را زدیم", "نوش جان! این مسیر برای مشتری‌های تو هم همین‌قدر روشن است.", "done"]],
    table: [["آشپز دست‌به‌کار شد", "از آشپزخانه‌ی باز می‌توانی تماشایش کنی.", "cook"], ["دارد می‌آید سر میزت", "راه را باز کنید، داغ است!", "serve"], ["نوش جان", "این مسیر برای مشتری‌های تو هم همین‌قدر روشن است.", "done"]]
  };
  let timers = [], order = 104;
  function run() {
    timers.forEach(clearTimeout); timers = [];
    const plan = PLAN[mode], c = count(), total = $("[data-total]").textContent;
    $("[data-path]").innerHTML = ["پخت", mode === "bike" ? "در راه" : "سرو", "رسید"].map((s) => "<li><span>" + s + "</span></li>").join("");
    $('[data-act="cook"]').src = act.cook;
    $('[data-act="go"]').src = mode === "bike" ? act.go : act.serve;
    $('[data-act="done"]').src = act.done;
    $("[data-owner-title]").textContent = "سفارش تازه، شماره‌ی " + n(++order);
    $("[data-owner-text]").textContent = n(c) + " قلم، " + total + "، " + (mode === "bike" ? "ارسال با پیک" : "سر میز");
    $("[data-owner]").classList.remove("on", "ok");
    $("[data-cta]").hidden = true;
    const step = (i) => {
      const [title, text, who] = plan[i];
      $("[data-live-title]").textContent = title;
      $("[data-live-text]").textContent = text;
      $("[data-scene]").dataset.at = ["cook", "go", "done"][i];
      $("[data-scene]").classList.toggle("moving", who === "go");
      $$("[data-path] li").forEach((li, k) => { li.className = k < i ? "past" : k === i ? "now" : ""; });
      if (i === plan.length - 1) { $("[data-cta]").hidden = false; $$("[data-path] li").forEach((li) => { li.className = "past"; }); }
    };
    step(0);
    timers.push(setTimeout(() => $("[data-owner]").classList.add("on"), 700), setTimeout(() => $("[data-owner]").classList.add("ok"), 2200), setTimeout(() => step(1), 4200), setTimeout(() => step(2), 8600));
  }
  $("[data-order]").addEventListener("click", () => { box.close(); live.showModal(); run(); });
  live.addEventListener("close", () => {
    timers.forEach(clearTimeout);
    if ($("[data-cta]").hidden) return;
    tray.clear(); renderTray();
  });

  /* ---------- Seating map ---------- */
  // x, y: centre in % of the room; seats around each table.
  const TABLES = [
    { id: 1, x: 17, y: 30, seats: 2, note: "کنار پنجره" }, { id: 2, x: 50, y: 30, seats: 4, note: "کنار پنجره" }, { id: 3, x: 83, y: 30, seats: 2, note: "کنار پنجره" },
    { id: 4, x: 22, y: 57, seats: 4, note: "وسط سالن" }, { id: 5, x: 62, y: 57, seats: 6, note: "وسط سالن" },
    { id: 6, x: 17, y: 83, seats: 2, note: "نزدیک آشپزخانه" }, { id: 7, x: 50, y: 83, seats: 4, note: "نزدیک آشپزخانه" }, { id: 8, x: 83, y: 83, seats: 2, note: "دنج و گوشه" }
  ];
  const FACES = ["clinic", "shop", "beauty", "realestate", "education", "hotel", "fitness", "law", "interior", "coder"];
  const DAYS = (() => {
    const f = new Intl.DateTimeFormat("fa-IR", { weekday: "long", timeZone: "Asia/Tehran" });
    return [0, 1, 2].map((k) => [String(k), k === 0 ? "امروز" : k === 1 ? "فردا" : f.format(Date.now() + k * 864e5)]);
  })();
  const tehran = () => { const p = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Tehran", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()); return +p.find((x) => x.type === "hour").value + p.find((x) => x.type === "minute").value / 60; };
  const HOURS = [13, 19, 20, 21, 22];
  const pick = { day: "0", time: "20", guests: 2, table: 0 };
  if (tehran() > 21.5) pick.day = "1"; else if (tehran() > 19.5) pick.time = "22";

  const room = $("[data-room]");
  const seed = (t) => (t.id * 3 + pick.day * 5 + pick.time * 7) % 8;
  const busy = (t) => seed(t) < 3;
  function seatsOf(t) {
    // Two rows of chairs for a long table, otherwise one on each side.
    if (t.seats === 2) return [[-56, 0], [56, 0]];
    if (t.seats === 4) return [[-56, 0], [56, 0], [0, -56], [0, 56]];
    return [[-58, 0], [58, 0], [-24, -60], [24, -60], [-24, 60], [24, 60]];
  }
  TABLES.forEach((t) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "tbl tbl--" + t.seats; b.style.cssText = "left:" + t.x + "%;top:" + t.y + "%"; b.dataset.id = t.id;
    b.innerHTML = seatsOf(t).map(([x, y]) => '<i style="--x:' + x + "%;--y:" + y + '%"></i>').join("") + "<b>" + n(t.id) + "</b>";
    b.addEventListener("click", () => {
      if (b.getAttribute("aria-disabled") === "true") { replay(b, "no"); window.toast(busy(t) ? "این میز در این ساعت مهمان دارد." : "این میز برای " + n(pick.guests) + " نفر کوچک است."); return; }
      pick.table = t.id; renderRoom();
    });
    room.append(b);
  });
  function renderRoom() {
    const now = TABLES.find((t) => t.id === pick.table);
    if (now && (busy(now) || now.seats < pick.guests)) pick.table = 0;
    let f = +pick.day * 3 + +pick.time;
    TABLES.forEach((t) => {
      const b = $('.tbl[data-id="' + t.id + '"]', room), taken = busy(t), small = !taken && t.seats < pick.guests, mine = pick.table === t.id;
      b.className = "tbl tbl--" + t.seats + (taken ? " is-busy" : small ? " is-small" : mine ? " is-mine" : " is-free");
      b.setAttribute("aria-disabled", String(taken || small));
      b.setAttribute("aria-pressed", String(mine));
      b.setAttribute("aria-label", "میز " + n(t.id) + "، " + n(t.seats) + " نفره، " + t.note + (taken ? "، پر" : small ? "، کوچک" : "، خالی"));
      const guests = taken ? Math.max(2, t.seats - (seed(t) % 2)) : 0;
      $$("i", b).forEach((s, k) => {
        s.className = k < guests ? "face face--" + FACES[f++ % FACES.length] : mine && k < pick.guests ? "you" : "";
        s.innerHTML = k < guests ? '<img src="' + TOONS + s.className.split("face--")[1] + '-0-s.webp" alt="">' : "";
      });
    });
    const t = TABLES.find((x) => x.id === pick.table);
    $("[data-guests]").textContent = n(pick.guests);
    $("[data-book-go]").disabled = !t;
    $("[data-book-line]").textContent = t ? "میز " + n(t.id) + "، " + t.note + "؛ " + DAYS[+pick.day][1] + " ساعت " + n(+pick.time) : "روی یکی از میزهای روشن بزن.";
  }
  segment($("[data-days]"), DAYS, () => pick.day, (v) => { pick.day = v; renderRoom(); });
  segment($("[data-times]"), HOURS.map((h) => [String(h), n(h)]), () => pick.time, (v) => { pick.time = v; renderRoom(); });
  $$("[data-guest]").forEach((b) => b.addEventListener("click", () => { pick.guests = Math.max(1, Math.min(6, pick.guests + +b.dataset.guest)); renderRoom(); }));
  $("[data-book]").addEventListener("submit", (e) => {
    e.preventDefault();
    const t = TABLES.find((x) => x.id === pick.table);
    if (!t) return;
    $("[data-ticket-chef]").src = act.done;
    $("[data-ticket-rows]").replaceChildren(...[["رستوران", $("#sign-name").value.trim() || "ترنج"], ["میز", n(t.id) + "، " + t.note], ["زمان", DAYS[+pick.day][1] + " ساعت " + n(+pick.time)], ["مهمان", n(pick.guests) + " نفر"]].map(([k, v]) => {
      const row = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
      dt.textContent = k; dd.textContent = v; row.append(dt, dd); return row;
    }));
    $("[data-ticket]").showModal();
  });

  /* ---------- Name on the sign, opening hours ---------- */
  const sign = $("#sign-name");
  const pen = document.createElement("canvas").getContext("2d");
  const size = () => { const f = getComputedStyle(sign); pen.font = f.fontWeight + " " + f.fontSize + " " + f.fontFamily; sign.style.width = Math.ceil(pen.measureText(sign.value).width) + 8 + "px"; };
  sign.addEventListener("input", () => { size(); $("[data-sign-tip]").hidden = true; });
  sign.addEventListener("focus", () => { sign.select(); $("[data-sign-tip]").hidden = true; });
  sign.addEventListener("blur", () => { if (!sign.value.trim()) sign.value = "ترنج"; size(); });
  $("[data-sign]").addEventListener("submit", (e) => { e.preventDefault(); sign.blur(); talk("«" + sign.value.trim() + "»؟ چه اسم خوبی! تابلو را عوض کردم."); replay(chef, "hop"); });
  size();
  if (document.fonts) document.fonts.ready.then(size);
  const hour = tehran(), opened = hour >= 12 && hour < 23;
  $("[data-open]").innerHTML = "<i></i>" + (opened ? "باز است" : "از ساعت ۱۲ باز می‌کنیم");
  $("[data-open]").classList.toggle("is-open", opened);

  renderTray();
  renderRoom();
  paint();
})();
