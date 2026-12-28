/* Movement shared by the sample sites: photos with real depth, particles, words and cards that arrive, cards that
   lean towards the mouse, numbers that count, and one full-screen scene per site. No dependencies.
   Runs only for visitors who may see the site and who have not asked for reduced motion. */
(function () {
  const root = document.documentElement;
  const slug = (location.pathname.match(/showcase\/([a-z]+)/) || [])[1];
  const SITES = {
    clinic: { air: "dust", tint: "255,255,255", words: "rise", looks: [{}, { air: "", words: "pop", cards: "pop", open: "slash" }, { words: "blur", cards: "calm", open: "page" }] },
    shop: { air: "petals", tint: "226,132,130", words: "drop", looks: [{ air: "" , cards: "turn" }, { air: "", words: "pop", cards: "pop", open: "dots" }, { words: "blur", cards: "calm", open: "page" }] },
    beauty: { air: "petals", tint: "214,140,146", words: "blur", looks: [{ air: "", cards: "zoom" }, { air: "", words: "pop", cards: "pop", open: "dots" }, { words: "rise", cards: "calm", open: "frame" }] },
    restaurant: { air: "", tint: "255,176,72", words: "glow", looks: [{ cards: "slide" }, { words: "drop", cards: "pop", open: "circle" }, { words: "blur", cards: "calm", open: "page" }] },
    realestate: { air: "lights", tint: "255,206,130", words: "rise", cycle: true, looks: [{ cards: "zoom" }, { air: "", words: "slam", cards: "pop", open: "slash" }, { air: "", words: "rise", cards: "calm", open: "curtain" }] },
    education: { air: "signs", tint: "255,255,255", words: "pop", looks: [{ air: "", words: "glow", cards: "zoom" }, { air: "", words: "slam", cards: "turn", open: "towers" }, { air: "", words: "rise", cards: "calm", open: "page" }] },
    hotel: { air: "stars", tint: "255,236,200", words: "blur", looks: [{ air: "", words: "glow", cards: "zoom" }, { air: "", words: "pop", cards: "turn", open: "dots" }, { air: "", words: "drop", cards: "calm", cycle: true, open: "frame" }] },
    fitness: { air: "speed", tint: "255,120,100", words: "slam", looks: [{ air: "", words: "slam", cards: "zoom" }, { air: "", words: "pop", cards: "pop", open: "circle" }, { words: "slam", cards: "slide", open: "blinds" }] },
    law: { air: "dust", tint: "240,206,140", words: "rise", looks: [{ air: "", words: "rise", cards: "calm" }, { air: "", words: "pop", cards: "pop", open: "slash" }, { words: "blur", cards: "slide", open: "curtain" }] },
    interior: { air: "dust", tint: "255,240,210", words: "drop", looks: [{ air: "", words: "drop", cards: "turn" }, { air: "", words: "pop", cards: "pop", open: "blinds" }, { air: "", words: "blur", cards: "calm", open: "page" }] },
  };
  // A sample with several looks may move differently in each one.
  const site = SITES[slug] && { ...SITES[slug], ...(SITES[slug].looks || [])[lookNow() - 1] };
  function lookNow() {
    let kept = 0;
    try { kept = sessionStorage.getItem("aisa-look-" + slug); } catch {}
    return Number(new URLSearchParams(location.search).get("look") || kept) || 1;
  }
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const weak = navigator.deviceMemory <= 2;
  const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const EASE = "cubic-bezier(.16,1,.3,1)";
  const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));

  /* Where the mouse is, from -1 to 1, followed softly. Without a mouse the point wanders by itself. */
  const point = { x: 0, y: 0, toX: 0, toY: 0, seen: 0 };
  function followMouse(now) {
    if (now - point.seen > 3500) { point.toX = Math.sin(now / 2600) * 0.75; point.toY = Math.cos(now / 3400) * 0.55; }
    point.x += (point.toX - point.x) * 0.055;
    point.y += (point.toY - point.y) * 0.055;
  }

  /* One loop for everything; each part runs only while it is on screen. */
  const parts = [];
  let running = false, before = 0, frames = 0, spent = 0, dropped = false;
  function loop(now) {
    if (document.hidden || !parts.some((p) => p.on)) { running = false; before = 0; return; }
    // A device that cannot keep up gets the plain photo back; the rest of the movement is light.
    if (before && now - before < 400) { spent += now - before; frames++; }
    before = now;
    if (frames === 70) {
      if (spent / frames > 42) {
        dropped = true;
        document.querySelectorAll(".mx-depth,.mx-air").forEach((c) => c.remove());
        for (const p of parts) if (p.heavy) { p.on = false; p.draw = () => {}; }
      }
      frames = spent = 0;
    }
    followMouse(now);
    for (const p of parts) if (p.on) p.draw(now);
    requestAnimationFrame(loop);
  }
  const wake = () => { if (!running) { running = true; requestAnimationFrame(loop); } };
  function part(el, draw, heavy) {
    const p = { on: false, draw, heavy };
    parts.push(p);
    new IntersectionObserver(([e]) => { p.on = e.isIntersecting && !(heavy && dropped); if (p.on) wake(); }).observe(el);
  }

  /* ---------- photos with depth: near things move more than far ones ---------- */
  const VERT = "attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;v.y=1.-v.y;gl_Position=vec4(a,0.,1.);}";
  const FRAG = "precision mediump float;varying vec2 v;uniform sampler2D p0,d0,p1,d1;uniform vec4 c0,c1;uniform vec2 m;uniform float k,z;" +
    "vec4 look(sampler2D p,sampler2D d,vec4 c){vec2 u=(v-.5)/z+.5;vec2 q=c.xy+u*c.zw;vec2 s=q;" +
    "for(int i=0;i<5;i++){s=q+m*(texture2D(d,s).r-.42);}return texture2D(p,clamp(s,.001,.999));}" +
    "void main(){vec4 a=look(p0,d0,c0);if(k>0.){float e=smoothstep(0.,1.,k);a=mix(a,look(p1,d1,c1),e);}gl_FragColor=vec4(a.rgb,1.);}";
  const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

  function depth(hero) {
    const all = [...hero.querySelectorAll("img")].filter((i) => i.offsetWidth && /demos\/photo\//.test(i.currentSrc || i.src));
    const showing = () => all.find((i) => i.hasAttribute("data-active")) || all[0];
    const first = showing();
    if (!first) return;
    const canvas = document.createElement("canvas");
    canvas.className = "mx-depth";
    canvas.setAttribute("aria-hidden", "true");
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
    if (!gl) return;
    const program = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(program, s);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, "a");
    gl.vertexAttribPointer(gl.getAttribLocation(program, "a"), 2, gl.FLOAT, false, 0, 0);
    const at = (n) => gl.getUniformLocation(program, n);
    const spots = { m: at("m"), k: at("k"), z: at("z"), c: [at("c0"), at("c1")] };
    ["p0", "d0", "p1", "d1"].forEach((n, i) => gl.uniform1i(at(n), i));
    const put = (unit, picture) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, picture);
    };

    const seen = new Map();
    const fetchBoth = (img) => {
      const src = img.currentSrc || img.src;
      if (!seen.has(src)) {
        const map = src.replace(/(-(?:800|1100))?\.webp$/, "-depth.webp");
        // Only the opening photos have a depth map; the others stay plain pictures.
        seen.set(src, /-hero|(hotel|realestate)-[23]\b/.test(src) ? Promise.all([load(src), load(map)]) : Promise.reject(new Error("no depth map")));
      }
      return seen.get(src);
    };
    let now = null, next = null, fade = 0, started = 0;
    const box = first.offsetParent || hero;
    if (getComputedStyle(box).position === "static") box.style.position = "relative";

    function fit() {
      const img = (next || now).img, css = getComputedStyle(img);
      canvas.style.left = img.offsetLeft + "px"; canvas.style.top = img.offsetTop + "px";
      canvas.style.width = img.offsetWidth + "px"; canvas.style.height = img.offsetHeight + "px";
      for (const k of ["borderRadius", "filter", "zIndex", "maskImage", "clipPath"]) canvas.style[k] = css[k];
      const sharp = Math.min(devicePixelRatio || 1, mouse ? 1.5 : 1.25, 1700 / (img.offsetWidth || 1));
      const w = Math.round(img.offsetWidth * sharp), h = Math.round(img.offsetHeight * sharp);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      [now, next].forEach((s, i) => {
        if (!s) return;
        // The same crop the browser makes for object-fit: cover.
        const pw = s.pic.naturalWidth, ph = s.pic.naturalHeight, scale = Math.max(w / pw, h / ph);
        const cw = w / scale / pw, ch = h / scale / ph;
        const pos = getComputedStyle(s.img).objectPosition.split(" ").map((x) => (x.endsWith("%") ? parseFloat(x) / 100 : 0.5));
        gl.uniform4f(spots.c[i], (1 - cw) * pos[0], (1 - ch) * (pos[1] === undefined ? 0.5 : pos[1]), cw, ch);
      });
    }
    function show(img) {
      fetchBoth(img).then(([pic, map]) => {
        if (showing() !== img) return;
        const unit = now ? 2 : 0;
        put(unit, pic); put(unit + 1, map);
        if (now) { next = { img, pic, map }; fade = performance.now(); } else {
          now = { img, pic, map };
          img.after(canvas);
          requestAnimationFrame(() => canvas.classList.add("is-on"));
        }
        fit();
      }).catch(() => { if (now && now.img !== img) canvas.classList.remove("is-on"); });
    }
    const start = () => show(first);
    if (first.complete && first.naturalWidth) start(); else first.addEventListener("load", start, { once: true });
    if (all.length > 1) new MutationObserver(() => { const img = showing(); if (now && img !== (next || now).img) show(img); }).observe(hero, { subtree: true, attributes: true, attributeFilter: ["data-active"] });
    new ResizeObserver(() => { if (now) fit(); }).observe(first);
    canvas.addEventListener("webglcontextlost", () => canvas.remove());

    part(hero, (time) => {
      if (!now) return;
      started = started || time;
      let k = 0;
      if (next) {
        k = clamp((time - fade) / 1100);
        if (k === 1) { put(0, next.pic); put(1, next.map); now = next; next = null; k = 0; fit(); }
      }
      // It settles from a little closer when it first appears, and comes closer again while scrolling away.
      const settle = Math.pow(1 - clamp((time - started) / 2200), 3), gone = clamp(-hero.getBoundingClientRect().top / hero.offsetHeight);
      gl.uniform2f(spots.m, point.x * (mouse ? 0.034 : 0.026), point.y * 0.022 + gone * 0.05);
      gl.uniform1f(spots.z, 1.045 + settle * 0.13 + gone * 0.1);
      gl.uniform1f(spots.k, k);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }, true);
  }

  /* ---------- what floats in the air of the opening ---------- */
  function air(hero) {
    const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d");
    canvas.className = "mx-air";
    canvas.setAttribute("aria-hidden", "true");
    // Over the photo, under everything that is read or pressed.
    for (const box of hero.children) if (!box.matches("picture,[class*=media],[class*=shade]") && box.offsetHeight) {
      if (getComputedStyle(box).position === "static") box.style.position = "relative";
      if (!(getComputedStyle(box).zIndex > 1)) box.style.zIndex = 2;
    }
    hero.append(canvas);
    const kind = site.air, tint = site.tint, rnd = (a, b) => a + Math.random() * (b - a);
    const COUNT = { dust: 46, petals: 20, embers: 54, lights: 26, signs: 16, stars: 60, speed: 22 }[kind];
    const SIGNS = ["A", "ب", "?", "{ }", "Ä", "hi", "</>", "ß", "!", "ß", "abc", "+"];
    let w = 0, h = 0, things = [], page;
    const make = (anywhere) => {
      const t = { x: rnd(0, w), y: anywhere ? rnd(0, h) : kind === "embers" || kind === "signs" ? h + 20 : -20, near: rnd(0.35, 1), turn: rnd(0, 6.3), age: rnd(0, 9), sign: SIGNS[(Math.random() * SIGNS.length) | 0] };
      if (kind === "speed") { t.x = anywhere ? rnd(0, w) : w + 200; t.y = rnd(0, h); }
      return t;
    };
    new ResizeObserver(() => {
      w = canvas.width = hero.clientWidth; h = canvas.height = hero.clientHeight;
      // The part of the opening that holds the words: things nearly fade out there.
      const top = hero.getBoundingClientRect(), title = hero.querySelector("h1");
      page = { l: w, t: h, r: 0, b: 0 };
      for (const el of [title, ...title.parentElement.querySelectorAll("p,a,strong")]) {
        const range = document.createRange(); range.selectNodeContents(el);
        const b = range.getBoundingClientRect();
        if (!b.width) continue;
        page = { l: Math.min(page.l, b.left - top.left), t: Math.min(page.t, b.top - top.top), r: Math.max(page.r, b.right - top.left), b: Math.max(page.b, b.bottom - top.top) };
      }
      things = Array.from({ length: Math.round(COUNT * clamp(w / 1300, 0.45, 1)) }, () => make(true));
    }).observe(hero);
    let last = 0;
    part(hero, (time) => {
      const s = Math.min(0.05, (time - last) / 1000); last = time;
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < things.length; i++) {
        const t = things[i], n = t.near;
        t.age += s;
        const x = t.x - point.x * 26 * n, y = t.y - point.y * 16 * n;
        // 0 on the words, 1 from 70 pixels away.
        const away = clamp(Math.max(page.l - x, x - page.r, page.t - y, y - page.b, 0) / 70);
        t.alpha = t.alpha === undefined ? away : t.alpha + (away - t.alpha) * Math.min(1, s * 4);
        ctx.globalAlpha = 0.1 + 0.9 * t.alpha;
        if (kind === "petals") {
          t.y += (18 + 34 * n) * s; t.x += Math.sin(t.age * 0.9 + t.turn) * 26 * s; t.turn += s * 0.7 * n;
          ctx.save(); ctx.translate(x, y); ctx.rotate(t.turn); ctx.scale(1, 0.45 + 0.5 * Math.abs(Math.sin(t.age * 1.3)));
          ctx.fillStyle = `rgba(${tint},${0.35 + 0.4 * n})`; const r = 5 + 9 * n;
          ctx.beginPath(); ctx.moveTo(0, -r); ctx.bezierCurveTo(r, -r, r, r * 0.6, 0, r); ctx.bezierCurveTo(-r, r * 0.6, -r, -r, 0, -r); ctx.fill(); ctx.restore();
        } else if (kind === "embers") {
          t.y -= (26 + 60 * n) * s; t.x += Math.sin(t.age * 2 + t.turn) * 20 * s;
          const glow = (0.35 + 0.65 * Math.abs(Math.sin(t.age * 4 + t.turn))) * clamp(t.y / (h * 0.55)), r = 1 + 2 * n;
          ctx.fillStyle = `rgba(${tint},${0.16 * glow})`; ctx.beginPath(); ctx.arc(x, y, r * 4, 0, 6.3); ctx.fill();
          ctx.fillStyle = `rgba(${tint},${0.95 * glow})`; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fill();
        } else if (kind === "signs") {
          t.y -= (12 + 24 * n) * s;
          ctx.save(); ctx.translate(x + Math.sin(t.age + t.turn) * 14, y); ctx.rotate(Math.sin(t.age * 0.8 + t.turn) * 0.3);
          ctx.font = `800 ${Math.round(16 + 24 * n)}px Estedad, sans-serif`; ctx.fillStyle = `rgba(${tint},${0.12 + 0.26 * n})`; ctx.fillText(t.sign, 0, 0); ctx.restore();
        } else if (kind === "speed") {
          t.x -= (500 + 900 * n) * s; const len = 70 + 190 * n, g = ctx.createLinearGradient(x, 0, x + len, 0);
          g.addColorStop(0, `rgba(${tint},${0.5 * n})`); g.addColorStop(1, `rgba(${tint},0)`);
          ctx.fillStyle = g; ctx.fillRect(x, y, len, 1 + 1.6 * n);
        } else {
          const still = kind === "stars" || kind === "lights";
          if (still) { if (t.age > 9) t.age = 0; } else { t.y -= 7 * n * s; t.x += Math.sin(t.age * 0.5 + t.turn) * 9 * s; if (t.y < -20) t.y = h + 10; }
          const shine = still ? Math.pow(Math.abs(Math.sin(t.age * 0.7 + t.turn)), 3) : 0.35 + 0.65 * Math.abs(Math.sin(t.age * 0.6 + t.turn));
          const r = kind === "lights" ? 2 + 5 * n : kind === "stars" ? 0.8 + 1.3 * n : 1 + 2.4 * n;
          const yy = kind === "stars" ? y * 0.55 : y;
          ctx.fillStyle = `rgba(${tint},${0.14 * shine})`; ctx.beginPath(); ctx.arc(x, yy, r * 3.2, 0, 6.3); ctx.fill();
          ctx.fillStyle = `rgba(${tint},${0.75 * shine})`; ctx.beginPath(); ctx.arc(x, yy, r, 0, 6.3); ctx.fill();
        }
        if (t.y > h + 30 || t.y < -40 || t.x < -300) things[i] = make(false);
      }
    }, true);
  }

  /* ---------- words and cards arrive ---------- */
  const FROM = {
    rise: { opacity: 0, transform: "translateY(.7em) rotate(3deg)" },
    drop: { opacity: 0, transform: "translateY(-.6em) scale(.92)" },
    blur: { opacity: 0, filter: "blur(14px)", transform: "translateY(.25em) scale(1.06)" },
    glow: { opacity: 0, filter: "blur(10px) brightness(2.4)", transform: "scale(1.12)" },
    pop: { opacity: 0, transform: "scale(.4) rotate(-8deg)" },
    slam: { opacity: 0, transform: "translateX(-1.2em) skewX(22deg)" },
  };
  function words(title, delay) {
    if (!title.dataset.mx) {
      title.dataset.mx = "1";
      const walk = document.createTreeWalker(title, NodeFilter.SHOW_TEXT), texts = [];
      while (walk.nextNode()) if (walk.currentNode.textContent.trim() && !walk.currentNode.parentElement.closest("svg,.sr-only")) texts.push(walk.currentNode);
      for (const node of texts) {
        const out = document.createDocumentFragment();
        for (const bit of node.textContent.split(/(\s+)/)) {
          if (!bit) continue;
          if (/^\s+$/.test(bit)) { out.append(bit); continue; }
          const w = document.createElement("mx-w"); w.className = "mx-word"; w.textContent = bit; out.append(w);
        }
        node.replaceWith(out);
      }
    }
    title.querySelectorAll(".mx-word").forEach((w, i) => w.animate([FROM[site.words], { opacity: 1, transform: "none", filter: "none" }],
      { duration: 900, delay: delay + i * 85, easing: site.words === "pop" ? "cubic-bezier(.2,1.7,.4,1)" : EASE, fill: "backwards" }));
  }
  const CARDS = {
    pop: [[{ opacity: 0, transform: "translateY(90px) scale(.7) rotate(-3deg)" }, { opacity: 1, offset: 0.3 }, { opacity: 1, transform: "none" }], 900, "cubic-bezier(.2,1.5,.4,1)"],
    calm: [[{ opacity: 0, clipPath: "inset(0 0 100% 0)", transform: "translateY(40px)" }, { opacity: 1, clipPath: "inset(0 0 -10% 0)", transform: "none" }], 1500, EASE],
    slide: [[{ opacity: 0, transform: "translateX(-120px)" }, { opacity: 1, transform: "none" }], 1000, EASE],
    zoom: [[{ opacity: 0, transform: "scale(1.18)", filter: "blur(8px)" }, { opacity: 1, transform: "none", filter: "none" }], 1100, EASE],
    turn: [[{ opacity: 0, transform: "perspective(1100px) rotateY(55deg) translateX(-60px)" }, { opacity: 1, offset: 0.4 }, { opacity: 1, transform: "perspective(1100px) rotateY(0) translateX(0)" }], 1200, EASE],
  };
  const enter = (el, delay, from) => !from && CARDS[site.cards] ? el.animate(CARDS[site.cards][0], { duration: CARDS[site.cards][1], delay, easing: CARDS[site.cards][2], fill: "backwards" }) : el.animate(from ? [from, { opacity: 1, transform: "none" }] : mouse
    // Large screens: a card swings up from well below its place.
    ? [{ opacity: 0, transform: "perspective(1000px) translateY(170px) rotateX(30deg) scale(.86)" }, { opacity: 1, offset: 0.25 }, { opacity: 1, transform: "perspective(1000px) translateY(0) rotateX(0) scale(1)" }]
    : [{ opacity: 0, transform: "translateY(54px) scale(.96)" }, { opacity: 1, transform: "none" }], { duration: from || !mouse ? 950 : 1200, delay, easing: EASE, fill: "backwards" });

  /** Rows of cards on the page: at least three brothers of the same kind, side by side or below each other. */
  function rows() {
    const out = [];
    document.querySelectorAll("main ul, main ol, main dl, main div").forEach((box) => {
      if (box.closest(".hero,.mx-story,form,dialog,[role=tablist],[data-mx-row]")) return;
      const kids = [...box.children].filter((k) => k.offsetHeight > 96 && k.offsetWidth > 130 && k.offsetWidth < 760);
      if (kids.length >= 3 && kids.length >= box.children.length - 1 && kids.every((k) => k.tagName === kids[0].tagName)) { box.dataset.mxRow = ""; out.push([box, kids]); }
    });
    return out;
  }

  function arrivals() {
    const eye = new IntersectionObserver((list) => {
      for (const e of list) if (e.isIntersecting) {
        eye.unobserve(e.target);
        const go = waiting.get(e.target); waiting.delete(e.target);
        e.target.classList.remove("mx-wait");
        if (go) go(e.target);
      }
    }, { rootMargin: "0px 0px -9% 0px" });
    const waiting = new Map();
    // Things to the side of the screen, in a row that scrolls sideways, are never "seen" and must not wait.
    const below = (el) => { const b = el.getBoundingClientRect(); return b.top > innerHeight * 0.92 && b.right > 0 && b.left < innerWidth; };
    const wait = (el, go) => { if (below(el)) { el.classList.add("mx-wait"); waiting.set(el, go); eye.observe(el); } };

    document.querySelectorAll("main section:not(.hero):not(.mx-story) h2").forEach((h) => { if (!h.closest("dialog,[hidden]")) wait(h, (el) => words(el, 0)); });
    for (const [box, kids] of rows()) {
      const lefts = [...new Set(kids.map((k) => Math.round(k.offsetLeft)))].sort((a, b) => b - a);
      kids.forEach((k) => wait(k, (el) => enter(el, Math.min(5, Math.max(0, lefts.indexOf(Math.round(el.offsetLeft)))) * 110)));
      if (mouse && lefts.length > 1) {
        kids.forEach(tilt);
        // Filters build their cards anew.
        new MutationObserver((list) => list.forEach((m) => m.addedNodes.forEach((n) => { if (n.tagName === kids[0].tagName) tilt(n); }))).observe(box, { childList: true });
      }
    }
    // Photos inside the page open like a shutter.
    document.querySelectorAll("main section:not(.hero):not(.mx-story) img").forEach((img) => {
      if (img.offsetWidth < 320 || img.closest("[data-mx-row],dialog,[hidden]")) return;
      wait(img, (el) => el.animate([{ opacity: 0.2, clipPath: "inset(14% 12% 14% 12% round 28px)", transform: "scale(1.14)" }, { opacity: 1, clipPath: "inset(0 0 0 0 round 0)", transform: "none" }], { duration: 1500, easing: EASE }));
    });
    // Printing, find-in-page or a jump must never meet an empty place.
    addEventListener("beforeprint", () => waiting.forEach((_, el) => el.classList.remove("mx-wait")));
  }

  function tilt(card) {
    if (card.classList.contains("mx-tilt")) return;
    card.classList.add("mx-tilt");
    card.addEventListener("pointermove", (e) => {
      const b = card.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - 0.5, y = (e.clientY - b.top) / b.height - 0.5;
      card.classList.add("is-near");
      card.style.transform = `perspective(900px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 10).toFixed(2)}deg) translateY(-6px)`;
      card.style.boxShadow = `${(-x * 26).toFixed(0)}px ${(24 - y * 14).toFixed(0)}px 50px -20px #0007`;
    });
    card.addEventListener("pointerleave", () => { card.classList.remove("is-near"); card.style.transform = card.style.boxShadow = ""; });
  }

  /* Main buttons lean towards the mouse. */
  function magnets() {
    document.querySelectorAll('.hero a[class*="btn"],.hero-actions a').forEach((b) => {
      b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.22}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`; });
      b.addEventListener("pointerleave", () => { b.animate([{ translate: b.style.translate }, { translate: "0 0" }], { duration: 500, easing: "cubic-bezier(.2,1.8,.4,1)" }); b.style.translate = ""; });
    });
  }

  /* Numbers of the opening count up, in Persian figures. */
  function counts(hero) {
    hero.querySelectorAll('[class*="fact"] strong,[class*="fact"] .big,[class*="fact"] .num,[class*="stat"] dd').forEach((el) => {
      const text = el.textContent.trim();
      // Prices stay as they are: a half-counted amount would be a wrong one.
      if (!/^\+?[۰-۹]+[+٪]?$/.test(text)) return;
      const end = Number(text.replace(/[^۰-۹]/g, "").replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
      const begin = performance.now() + 700, show = new Intl.NumberFormat("fa-IR", { useGrouping: false });
      (function step(t) {
        const p = 1 - Math.pow(1 - clamp((t - begin) / 1500), 4);
        el.textContent = p === 1 ? text : text.replace(/[۰-۹]+/, show.format(Math.round(end * p)));
        if (p < 1) requestAnimationFrame(step);
      })(performance.now());
    });
  }

  /* ---------- the full-screen scene ---------- */
  function story(box) {
    // Each design of a sample opens the pictures in its own way (the first keeps the one in its page).
    if (site.open) box.dataset.open = site.open;
    // The second design shows the same pictures as a calm row; the third leaves them out (data-flow).
    if (root.dataset.look === "2") return;
    box.classList.add("mx-scene");
    const shots = [...box.querySelectorAll(".mx-shot")], dots = [...box.querySelectorAll(".mx-dots li")];
    const n = shots.length;
    let was = -1;
    part(box, () => {
      const r = box.getBoundingClientRect(), way = r.height - innerHeight;
      const p = clamp((44 - r.top) / way) * (n - 0.35);
      box.style.setProperty("--mx-x", point.x.toFixed(3)); box.style.setProperty("--mx-y", point.y.toFixed(3));
      if (Math.abs(p - was) < 0.0005) return;
      was = p;
      shots.forEach((s, i) => {
        const open = i ? clamp((p - i + 0.45) / 0.55) : 1, eased = open < 0.5 ? 2 * open * open : 1 - Math.pow(-2 * open + 2, 2) / 2;
        const text = i ? clamp((p - i + 0.12) / 0.2) : 1, leave = i < n - 1 ? 1 - clamp((p - i - 0.42) / 0.1) : 1;
        s.style.setProperty("--r", eased.toFixed(4)); s.style.setProperty("--v", open > 0 ? "visible" : "hidden");
        s.style.setProperty("--g", clamp((p - i + 0.5) / 1.5).toFixed(4)); s.style.setProperty("--t", text * leave > 0.02 ? 1 : 0);
        if (dots[i]) dots[i].style.setProperty("--f", clamp(p - i + (i ? 0.2 : 0)).toFixed(3));
      });
    });
  }

  /* The opening that has several pictures changes them by itself until someone chooses one. */
  function cycle(hero) {
    const options = [...hero.querySelectorAll('.sky-option input, button.sky-option, [class*="sky"] button, .dial-btn')];
    if (options.length < 2) return;
    let i = Math.max(0, options.findIndex((o) => o.checked || o.getAttribute("aria-pressed") === "true")), over = false;
    const timer = setInterval(() => {
      if (document.hidden || over || hero.getBoundingClientRect().bottom < 200) return;
      // Changes nobody asked for are not read out.
      hero.querySelectorAll("[aria-live]").forEach((e) => { e.setAttribute("aria-live", "off"); quiet.add(e); });
      i = (i + 1) % options.length;
      options[i].click();
    }, 5600);
    const quiet = new Set();
    const stop = (e) => { if (!e.isTrusted) return; clearInterval(timer); quiet.forEach((q) => q.setAttribute("aria-live", "polite")); };
    hero.addEventListener("pointerdown", stop);
    hero.addEventListener("keydown", stop);
    hero.addEventListener("pointerover", (e) => { over = !!e.target.closest('[class*="sky"],[class*="dial"],figcaption'); });
  }

  function start() {
    const hero = document.querySelector("main .hero");
    if (!site || !hero || calm || !root.classList.contains("demo-open") || !("animate" in Element.prototype)) return;
    root.classList.add("mx-on");
    if (mouse) addEventListener("pointermove", (e) => { point.toX = (e.clientX / innerWidth) * 2 - 1; point.toY = (e.clientY / innerHeight) * 2 - 1; point.seen = performance.now(); }, { passive: true });
    document.addEventListener("visibilitychange", wake);

    const title = hero.querySelector("h1");
    if (title) {
      words(title, 120);
      let after = 0;
      for (const el of title.parentElement.children) if (el !== title && !el.matches(".sr-only,svg") && el.getBoundingClientRect().height) enter(el, 380 + after++ * 110, { opacity: 0, transform: "translateY(26px)" });
    }
    counts(hero);
    if (!weak) { depth(hero); if (site.air) air(hero); }
    document.querySelectorAll(".mx-story").forEach(story);
    if (site.cycle) cycle(hero);
    if (mouse) magnets();

    const line = document.createElement("i");
    line.className = "mx-line"; line.setAttribute("aria-hidden", "true");
    const tone = document.querySelector(".mx-story");
    if (tone) line.style.setProperty("--mx-tone", getComputedStyle(tone).getPropertyValue("--mx-tone"));
    document.body.append(line);
    let asked = false;
    const mark = () => { asked = false; line.style.setProperty("--mx-p", clamp(scrollY / (root.scrollHeight - innerHeight)).toFixed(4)); };
    addEventListener("scroll", () => { if (!asked) { asked = true; requestAnimationFrame(mark); } }, { passive: true });
    // The sites fill their lists by script first.
    requestAnimationFrame(() => requestAnimationFrame(arrivals));
  }
  // base.js decides on DOMContentLoaded whether this visitor may see the site.
  if (document.readyState !== "complete") document.addEventListener("DOMContentLoaded", start); else start();
})();
