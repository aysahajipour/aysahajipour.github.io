/* Sealed demos (see scripts/seal-demos.mjs). At deploy each demo's page, styles and scripts move into a
   private Supabase Storage bucket that only signed-in users can read; the public page is only this loader.
   Signed in: download the demo with the visitor's own token and show it. Signed out: a blurred screenshot
   and a sign-up card that comes back here afterwards. The "__AISA_*__" values are filled in at deploy. */
(function () {
  const SB_URL = "__AISA_SB_URL__";
  const SB_KEY = "__AISA_SB_KEY__";
  const AUTH_KEY = "__AISA_AUTH_KEY__";
  const BUCKET = "demos";
  const slug = document.documentElement.getAttribute("data-demo") || "";
  const next = encodeURIComponent(location.pathname + location.search);
  // Each upload has its own name, so a page and its demo always belong to the same deploy.
  const file = document.documentElement.getAttribute("data-demo-file") || slug + ".html";
  const inFrame = window.top !== window.self;

  const TEXT = {
    fa: ["برای باز کردنش رایگان ثبت‌نام کن", "کمتر از یک دقیقه طول می‌کشد و بعدش به همین‌جا برمی‌گردی.", "ثبت‌نام رایگان", "حساب دارم", "بازگشت به سایت", "rtl", "دمو باز نشد", "اتصال به سرور برقرار نشد یا نشستت تمام شده است. دوباره امتحان کن یا یک بار دیگر وارد شو.", "دوباره امتحان کن"],
    en: ["This demo is for registered users", "Create a free account (takes under a minute) to open every demo. You will come straight back to this page afterwards.", "Sign up & view demo", "I have an account", "Back to the site", "ltr", "The demo did not open", "The server could not be reached or your session ended. Try again or sign in once more.", "Try again"],
    fr: ["Cette démo est réservée aux membres", "Créez un compte gratuit (moins d’une minute) pour ouvrir toutes les démos ; vous reviendrez ensuite directement ici.", "S’inscrire et voir la démo", "J’ai déjà un compte", "Retour au site", "ltr", "La démo ne s’est pas ouverte", "Le serveur est injoignable ou votre session a expiré. Réessayez ou reconnectez-vous.", "Réessayer"],
    ar: ["هذا العرض متاح للمستخدمين المسجّلين فقط", "أنشئ حسابًا مجانيًا (أقل من دقيقة) لفتح جميع العروض، وستعود بعدها مباشرة إلى هذه الصفحة.", "سجّل وشاهد العرض", "لدي حساب", "العودة إلى الموقع", "rtl", "لم يُفتح العرض", "تعذّر الاتصال بالخادم أو انتهت جلستك. حاول مرة أخرى أو سجّل الدخول من جديد.", "حاول مرة أخرى"],
  };
  // Each language has its own copy of a sample (clinic, clinic-en, ...), so the page itself says which one to speak.
  let lang = document.documentElement.lang;
  if (!TEXT[lang]) lang = "fa";
  const HOME = lang === "fa" ? "/" : "/" + lang + "/";
  const t = TEXT[lang];

  /* Signed in, but no mobile number yet: title, text and button. */
  const PHONE = {
    fa: ["فقط شماره‌ی موبایلت مانده", "یک بار می‌نویسی و همه‌ی نمونه‌ها باز می‌شوند.", "نوشتن شماره"],
    en: ["Only your mobile number is missing", "You enter it once and every sample opens.", "Enter my number"],
    fr: ["Il ne manque que votre numéro de mobile", "Vous l’indiquez une fois et tous les exemples s’ouvrent.", "Indiquer mon numéro"],
    ar: ["لم يبقَ سوى رقم جوالك", "تكتبه مرة واحدة وتُفتح جميع النماذج.", "كتابة الرقم"],
  }[lang];
  const hasPhone = (session) => String(((session.user || {}).user_metadata || {}).phone || "").replace(/\D/g, "").length >= 10;

  function readSession() {
    try { return JSON.parse(localStorage.getItem(AUTH_KEY) || "null"); } catch (e) { return null; }
  }

  /* An access token lasts an hour; refresh it the way supabase-js does and store the new session. */
  async function freshToken(session) {
    if (session.expires_at && session.expires_at * 1000 > Date.now() + 30000) return session.access_token;
    const res = await fetch(SB_URL + "/auth/v1/token?grant_type=refresh_token", {
      method: "POST",
      headers: { apikey: SB_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: session.refresh_token }),
    });
    if (!res.ok) throw Object.assign(new Error("refresh " + res.status), { signedOut: res.status >= 400 && res.status < 500 && res.status !== 429 });
    const s = await res.json();
    if (!s.access_token) throw new Error("refresh");
    if (!s.expires_at && s.expires_in) s.expires_at = Math.round(Date.now() / 1000) + s.expires_in;
    try { localStorage.setItem(AUTH_KEY, JSON.stringify(s)); } catch (e) { /* storage blocked */ }
    return s.access_token;
  }

  async function download(token) {
    return fetch(SB_URL + "/storage/v1/object/authenticated/" + BUCKET + "/" + encodeURIComponent(file), {
      headers: { apikey: SB_KEY, Authorization: "Bearer " + token },
    });
  }

  /* This script runs before the page is parsed, so that the download starts at once; drawing waits for the body. */
  const parsed = new Promise(done => {
    if (document.readyState !== "loading") done();
    else document.addEventListener("DOMContentLoaded", done, { once: true });
  });

  // While it downloads, the blurred picture is of the look that was asked for.
  const look = (location.search.match(/[?&]look=([123])(?!\d)/) || [])[1];
  if (look) parsed.then(() => { const p = document.querySelector(".demo-poster"); if (p) p.style.backgroundImage = 'url("../previews/' + slug + "-design-" + look + '.webp")'; });

  async function card(title, body, actions) {
    await parsed;
    const box = document.querySelector(".demo-gate") || document.createElement("div");
    box.className = "demo-gate";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", title);
    box.innerHTML = '<div class="demo-gate-card" dir="' + t[5] + '" lang="' + lang + '"><strong></strong><p></p><div></div></div>';
    box.querySelector("strong").textContent = title;
    box.querySelector("p").textContent = body;
    const row = box.querySelector(".demo-gate-card > div");
    actions.forEach(([label, href, cls]) => {
      const a = document.createElement("a");
      a.className = cls; a.href = href; a.textContent = label;
      row.append(a);
    });
    const back = document.createElement("a");
    back.className = "demo-gate-back"; back.href = HOME + "#work"; back.textContent = t[4];
    box.querySelector(".demo-gate-card").append(back);
    document.body.append(box);
    const main = row.querySelector("a");
    if (main) main.focus({ preventScroll: true });
    document.documentElement.classList.remove("demo-loading");
  }

  /* In the builder's frame the page around it shows the message. */
  function tell(type) {
    document.documentElement.classList.remove("demo-loading");
    window.parent.postMessage({ type }, location.origin);
  }

  function locked() {
    if (inFrame) return tell("aisa-locked");
    card(t[0], t[1], [[t[2], HOME + "account/?signup=1&next=" + next, "demo-gate-main"], [t[3], HOME + "account/?next=" + next, "demo-gate-alt"]]);
  }

  function numberMissing() {
    if (inFrame) return tell("aisa-locked");
    card(PHONE[0], PHONE[1], [[PHONE[2], HOME + "account/?next=" + next, "demo-gate-main"]]);
  }

  function failed() {
    if (inFrame) return tell("aisa-failed");
    card(t[6], t[7], [[t[8], location.pathname + location.search, "demo-gate-main"], [t[3], HOME + "account/?next=" + next, "demo-gate-alt"]]);
  }

  /* Only a refused session means "sign in again"; a dropped connection means "try again". */
  const stop = (e) => (e && e.signedOut ? locked() : failed());

  /* A signed-in visitor's browser keeps the site it downloaded (or that the home page fetched ahead, see
     src/lib/warmDemo.ts), so opening it needs no trip to the server. The name changes with every new version. */
  const STORE = "sample-sites";
  const key = "/showcase/" + slug + "/" + file;
  async function kept() {
    try { const hit = await (await caches.open(STORE)).match(key); return hit ? await hit.text() : ""; } catch (e) { return ""; }
  }
  async function keep(html) {
    try {
      const store = await caches.open(STORE);
      for (const old of await store.keys()) if (new URL(old.url).pathname.indexOf("/showcase/" + slug + "/") === 0) await store.delete(old);
      await store.put(key, new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } }));
    } catch (e) { /* no room or no storage: it is downloaded again next time */ }
  }
  async function show(html) {
    await parsed;
    document.open();
    document.write(html);
    document.close();
  }

  async function open() {
    const session = readSession();
    if (!session || !session.refresh_token || !slug) return locked();
    if (!hasPhone(session)) return numberMissing();
    const copy = await kept();
    if (copy) return show(copy);
    let token;
    try { token = await freshToken(session); } catch (e) { return stop(e); }
    let res;
    try { res = await download(token); } catch (e) { return failed(); }
    if (res.status === 400 || res.status === 401 || res.status === 403) {
      // Token refused (e.g. revoked): try once with a forced refresh, else ask to sign in again.
      try { token = await freshToken(Object.assign({}, session, { expires_at: 0 })); res = await download(token); } catch (e) { return stop(e); }
    }
    if (!res.ok) return failed();
    const html = await res.text();
    void keep(html);
    return show(html);
  }

  open();
})();
