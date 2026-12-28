"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";
import Link from "next/link";
import { ArrowUpLeft, Bell, ChevronLeft, ChevronRight, Lock, Palette, RotateCcw, X } from "lucide-react";
import { ACCOUNT_READY, askAccount } from "@/lib/askAccount";
import { hasDemoSession } from "@/lib/demoAccess";
import { demoBySlug, demoSite, lookShot, sampleFolder } from "@/lib/demos";
import { playBySlug, playDemos, playPic, tones, type PlayDemo, type PlayItem } from "@/lib/playDemos";
import { listed, LTR, nr, to } from "@/i18n/edition";
import { toons, type ToonName } from "@/lib/toons";
import { fastLine, mayFetchAhead, warmDemo } from "@/lib/warmDemo";
import { coverColours } from "./DemoCover";
import Pic from "./Pic";
import "./play-stage.css";

const toman = (n: number) => `${nr(n)} تومان`;
/** The arrow keys in the direction of reading. */
const [FORWARD, BACK] = LTR ? ["ArrowRight", "ArrowLeft"] : ["ArrowLeft", "ArrowRight"];
const calm = () => window.matchMedia("(prefers-reduced-motion:reduce)").matches;
/** When each step of the closing scene starts, in ms. */
const STEP_AT = [0, 3400, 7000];

/** On a wide screen the show turns its own pages until someone takes over. */
const TURN_EVERY = 4200;

/** How long one kind of site stays before the next one takes the stage by itself, in ms. */
const TOUR_EVERY = 4200;

const light = (src: string) => src.replace(/webp$/, "avif");
const figurePic = (slug: string) => playPic(slug, "self");

/** Fetches a picture ahead, in the format this browser will use. */
function fetchPic(src: string) {
  return new Promise<void>(done => {
    const box = document.createElement("picture"), source = document.createElement("source"), img = document.createElement("img");
    source.type = "image/avif"; source.srcset = light(src);
    box.append(source, img);
    img.onload = img.onerror = () => done();
    img.src = src;
  });
}

/** One design: as a phone shows it on phones, wide elsewhere. */
function LookPic({ slug, look }: { slug: string; look: number }) {
  const phone = lookShot(slug, look, true), wide = lookShot(slug, look), narrow = "(max-width:639px)";
  return <picture className="pic">
    <source media={narrow} srcSet={light(phone)} type="image/avif" width={390} height={700}/><source media={narrow} srcSet={phone} width={390} height={700}/>
    <source srcSet={light(wide)} type="image/avif"/>
    <img src={wide} alt="" width={800} height={480} loading="lazy" decoding="async"/>
  </picture>;
}

/**
 * The first look at a sample site: flick through what the business offers, choose, and watch what happens next.
 * A click on the picture opens the real sample site; "I want this one" plays what a customer would see.
 */
function Stage({ demo, name, site, locked, quiet, onEnter }: { demo: PlayDemo; name: string; site?: string; locked?: boolean; quiet?: boolean; onEnter?: () => void }) {
  const { slug, items } = demo;
  const reel = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<PlayItem[]>([]);
  const [line, setLine] = useState("");
  const [hops, setHops] = useState(0);
  const [step, setStep] = useState(-1);
  const [auto, setAuto] = useState(false);
  const taken = useRef(false);
  const item = items[at];
  const total = picked.reduce((sum, i) => sum + (i.price ?? 0), 0);
  const figure = toons[slug as ToonName].layers[0];

  /** Places each thing by its distance from the middle and reports which one is nearest. */
  const paint = useCallback(() => {
    const box = reel.current;
    if (!box) return;
    const middle = box.getBoundingClientRect().left + box.clientWidth / 2;
    const cards = Array.from(box.children) as HTMLElement[];
    const far = cards.map(c => (c.getBoundingClientRect().left + c.offsetWidth / 2 - middle) / (c.offsetWidth || 1));
    let best = 0;
    far.forEach((f, i) => {
      if (Math.abs(f) < Math.abs(far[best])) best = i;
      cards[i].style.setProperty("--p", Math.max(-1.6, Math.min(1.6, f)).toFixed(3));
    });
    setAt(old => { if (old !== best) setLine(""); return best; });
  }, []);

  useEffect(() => {
    const box = reel.current;
    if (!box) return;
    let frame = 0;
    const ask = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(paint); };
    const size = new ResizeObserver(ask);
    size.observe(box);
    box.addEventListener("scroll", ask, { passive: true });
    return () => { cancelAnimationFrame(frame); size.disconnect(); box.removeEventListener("scroll", ask); };
  }, [paint]);

  useEffect(() => {
    if (step < 0 || step >= demo.steps.length - 1) return;
    const timer = setTimeout(() => setStep(step + 1), STEP_AT[step + 1] - STEP_AT[step]);
    return () => clearTimeout(timer);
  }, [step, demo.steps.length]);

  function go(i: number) {
    const box = reel.current;
    const card = box?.children[Math.max(0, Math.min(items.length - 1, i))] as HTMLElement | undefined;
    if (!box || !card) return;
    const from = box.getBoundingClientRect().left + box.clientWidth / 2;
    const to = card.getBoundingClientRect().left + card.offsetWidth / 2;
    box.scrollBy({ left: to - from, behavior: calm() ? "auto" : "smooth" });
  }

  // Wide screens: pages turn by themselves while the show is in view, and rest while the mouse is on a button.
  useEffect(() => {
    const box = root.current;
    if (!box || calm() || !matchMedia("(min-width:900px)").matches) return;
    const eye = new IntersectionObserver(([e]) => setAuto(e.isIntersecting && !taken.current), { threshold: 0.45 });
    eye.observe(box);
    const take = (e: Event) => { if (e.isTrusted) { taken.current = true; setAuto(false); } };
    const kinds = ["pointerdown", "keydown", "touchstart"] as const;
    kinds.forEach(k => box.addEventListener(k, take, { passive: true }));
    // Everything on the stage leans a little with the mouse, near things more than far ones.
    let frame = 0;
    const lean = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const b = box.getBoundingClientRect();
        box.style.setProperty("--mx", ((e.clientX - b.left) / b.width * 2 - 1).toFixed(3));
        box.style.setProperty("--my", ((e.clientY - b.top) / b.height * 2 - 1).toFixed(3));
      });
    };
    box.addEventListener("pointermove", lean, { passive: true });
    return () => { eye.disconnect(); cancelAnimationFrame(frame); kinds.forEach(k => box.removeEventListener(k, take)); box.removeEventListener("pointermove", lean); };
  }, []);
  const turning = auto && !quiet && step < 0 && !picked.length;
  useEffect(() => {
    if (!turning) return;
    const timer = setTimeout(function next() {
      if (document.hidden || root.current?.querySelector("button:hover,button:focus-visible")) { again = setTimeout(next, 900); return; }
      go((at + 1) % items.length);
    }, TURN_EVERY);
    let again: ReturnType<typeof setTimeout> | undefined;
    return () => { clearTimeout(timer); clearTimeout(again); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new page starts a new wait
  }, [turning, at]);

  function choose(i: number) {
    const chosen = items[i];
    setLine(demo.cheers[picked.length % 2]);
    setHops(h => h + 1);
    fly(i);
    setPicked(old => (demo.many ? [...old, chosen] : [chosen]));
  }

  /** The chosen thing jumps into the bar at the bottom of the stage. */
  function fly(i: number) {
    const picture = reel.current?.children[i]?.querySelector("img"), box = root.current, end = bar.current;
    if (!picture || !box || !end || calm()) return;
    const a = picture.getBoundingClientRect(), b = end.getBoundingClientRect(), c = box.getBoundingClientRect();
    const ghost = picture.cloneNode() as HTMLImageElement;
    ghost.src = picture.currentSrc || picture.src;
    ghost.className = "ps-ghost";
    ghost.style.cssText = `left:${a.left - c.left}px;top:${a.top - c.top}px;width:${a.width}px`;
    box.append(ghost);
    const x = (LTR ? b.left + 40 : b.right - 40) - (a.left + a.width / 2), y = b.top + b.height / 2 - (a.top + a.height / 2);
    ghost.animate([
      { transform: "none" },
      { transform: `translate(${x * 0.25}px,-46px) scale(.8) rotate(-18deg)`, offset: 0.32 },
      { transform: `translate(${x}px,${y}px) scale(.12) rotate(-190deg)` },
    ], { duration: 640, easing: "cubic-bezier(.5,0,.8,.6)" }).onfinish = () => ghost.remove();
  }

  /** Anywhere on the picture except its own buttons leads into the real site. */
  function enter(event: MouseEvent) {
    if (!site || step >= 0 || (event.target as Element).closest("button,a,.ps-pages")) return;
    onEnter?.();
  }

  function onKey(event: KeyboardEvent) {
    if (step >= 0) return;
    if (event.key === FORWARD) go(at + 1);
    else if (event.key === BACK) go(at - 1);
    else return;
    event.preventDefault();
  }

  // The bottom menu of a phone must not cover the button that comes next.
  useEffect(() => {
    if (!picked.length) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wait = setTimeout(() => {
      const menu = document.querySelector(".pn")?.getBoundingClientRect();
      const floor = menu?.height ? menu.top : innerHeight;
      const hidden = (bar.current?.getBoundingClientRect().bottom ?? 0) + 12 - floor;
      if (hidden > 0) scrollBy({ top: hidden, behavior: calm ? "auto" : "smooth" });
    }, 650);
    return () => clearTimeout(wait);
  }, [picked.length]);

  function restart() {
    setStep(-1); setPicked([]); setLine("");
    // The button that was pressed goes away with the scene; the keyboard goes on from the stage.
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(".ps-buy button")?.focus({ preventScroll: true }));
  }

  const [a, b] = tones[item.tone];
  const done = step === demo.steps.length - 1;
  const summary = demo.many ? listed([`${nr(picked.length)} ${demo.unit}`, ...(total ? [toman(total)] : [])]) : picked[0]?.name;

  return <div ref={root} className="ps-stage" style={{ "--a": a, "--b": b } as CSSProperties} onKeyDown={onKey}>
    <span className="ps-air" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <i key={i}/>)}</span>
    <div className={`ps-main${site ? " is-door" : ""}`} inert={step >= 0} onClick={enter}>
      <p className="ps-sign" dir="auto">{site && <small>سایت {demo.tab}</small>}{name || demo.brand}</p>
      <div className="ps-reel-box">
        <div className="ps-reel" ref={reel} tabIndex={-1}>
          {items.map((x, i) => <button key={x.id} type="button" className="ps-thing" tabIndex={-1} aria-label={site ? `باز کردن سایت کامل: ${x.name}` : x.name} onClick={() => { if (i !== at) go(i); else if (site) onEnter?.(); else choose(i); }}>
            <Pic src={playPic(slug, x.id)} alt="" width={560} height={560} decoding="async" loading="lazy" draggable={false}/>
          </button>)}
        </div>
        <span className={`ps-pages${turning ? " is-turning" : ""}`} aria-hidden="true">{items.map((x, i) => <i key={x.id} className={i === at ? "is-now" : ""} onClick={() => go(i)}/>)}</span>
        <button type="button" className="ps-nav ps-prev" aria-label="قبلی" disabled={at === 0} onClick={() => go(at - 1)}><ChevronRight size={24} aria-hidden="true"/></button>
        <button type="button" className="ps-nav ps-next" aria-label="بعدی" disabled={at === items.length - 1} onClick={() => go(at + 1)}><ChevronLeft size={24} aria-hidden="true"/></button>
      </div>
      <div className="ps-say" key={item.id} aria-live={turning || quiet ? "off" : "polite"}>
        <h3>{item.name}</h3>
        <p>{item.desc}</p>
      </div>
      <div className="ps-buy">
        {item.price && <strong>{toman(item.price)}</strong>}
        <button type="button" onClick={() => choose(at)}>{demo.add}</button>
      </div>
      <div className="ps-who">
        <Pic key={hops} className={hops ? "is-hop" : ""} src={figurePic(slug)} alt="" width={figure.w} height={figure.h} loading="lazy" decoding="async"/>
        <p className="ps-bubble" key={line || item.id}>{line || item.line}</p>
      </div>
      <div className={`ps-bar${picked.length ? " is-on" : ""}`} ref={bar}>
        {picked.length ? <>
          <span className="ps-bar-pics" aria-hidden="true">{Array.from(new Set(picked)).slice(-3).map(x =>
            <Pic key={x.id} src={playPic(slug, x.id)} alt=""/>)}</span>
          <span className="ps-bar-text" role="status">{summary}</span>
          <button type="button" className="ps-clear" aria-label="پاک کردن انتخاب" onClick={() => { setPicked([]); setLine(""); }}><X size={18} aria-hidden="true"/></button>
          <button type="button" className="ps-send" onClick={() => setStep(0)}>{demo.send}</button>
        </> : <span className="ps-hint">{site ? <>روی تصویر بزن تا سایت {demo.tab} باز شود <ArrowUpLeft size={18} aria-hidden="true"/></> : "ورق بزن و هر کدام را خواستی لمس کن"}</span>}
      </div>
    </div>

    {step >= 0 && <div className={`ps-scene ps-scene-${step}`} role="group" aria-label="بعد از انتخاب چه می‌شود">
      <button type="button" className="ps-close" autoFocus aria-label="برگشتن" onClick={restart}><X size={22} aria-hidden="true"/></button>
      <div className="ps-show" aria-hidden="true">
        {demo.steps[step].art === "go" && <span className="ps-road"><i/><i/><i/></span>}
        <Pic key={step} src={playPic(slug, demo.steps[step].art)} alt="" className={demo.steps[step].art === "go" ? "is-go" : done ? "is-done" : "is-busy"}/>
        {/* The next picture is fetched before its turn. */}
        {!done && <Pic className="ps-ahead" src={playPic(slug, demo.steps[step + 1].art)} alt=""/>}
      </div>
      <div className="ps-tell">
        <div aria-live="polite"><h3>{demo.steps[step].title}</h3><p>{demo.steps[step].text}</p></div>
        <ol>{demo.steps.map((s, i) => <li key={s.label} className={i < step || done ? "is-past" : i === step ? "is-now" : ""}>{s.label}</li>)}</ol>
        <p className="ps-phone"><Bell size={20} aria-hidden="true"/><span><b>{demo.owner}</b><small>هم‌زمان روی گوشی صاحب کار: {summary}</small></span></p>
        <div className="ps-after">
          {site && <a href={site} className="ps-open">باز کردن سایت کامل <ArrowUpLeft size={18} aria-hidden="true"/></a>}
          <button type="button" className="ps-again" disabled={!done} onClick={restart}><RotateCcw size={17} aria-hidden="true"/> دوباره ببین</button>
          {site && locked && <p className="ps-lock"><Lock size={14} aria-hidden="true"/> با یک ثبت‌نام رایگان باز می‌شود</p>}
        </div>
      </div>
    </div>}
  </div>;
}

/** One business (with `only`) or all ten with a row of faces to choose from. */
export default function PlayStage({ only }: { only?: string }) {
  const [slug, setSlug] = useState(only ?? playDemos[0].slug);
  const [brand, setBrand] = useState("");
  const [locked, setLocked] = useState(false);
  const [near, setNear] = useState(false);
  const [opening, setOpening] = useState(false);
  /** The ten kinds take the stage in turn until the visitor picks something. */
  const [tour, setTour] = useState(!only);
  const [seen, setSeen] = useState(false);
  /** On stage only because it is its turn: the small picture of the site, which its card has already fetched, will do. */
  const passing = tour && !only && slug !== playDemos[0].slug;
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const check = () => setLocked(!hasDemoSession());
    check();
    window.addEventListener(ACCOUNT_READY, check);
    return () => window.removeEventListener(ACCOUNT_READY, check);
  }, []);

  // The visitor is about to reach this part: from here on its pictures and the chosen site are fetched ahead.
  useEffect(() => {
    if (!box.current) return;
    const eye = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); eye.disconnect(); } }, { rootMargin: "200px" });
    // Not before the page itself has arrived: on a slow line everything shares it.
    const target = box.current;
    const watch = () => eye.observe(target);
    if (document.readyState === "complete") watch(); else addEventListener("load", watch, { once: true });
    // Coming back with the browser's Back button must not find the "opening" note still there.
    const back = () => setOpening(false);
    addEventListener("pageshow", back);
    return () => { eye.disconnect(); removeEventListener("load", watch); removeEventListener("pageshow", back); };
  }, []);
  useEffect(() => {
    if (!near || only || !mayFetchAhead()) return;
    let stop = false;
    void (async () => {
      const now = playBySlug(slug);
      await Promise.all(now.items.slice(0, 2).map(i => fetchPic(playPic(slug, i.id))));
      // A kind that only passes by is not fetched any further.
      if (stop || passing) return;
      await warmDemo(slug);
      for (const i of now.items.slice(2)) if (!stop) await fetchPic(playPic(slug, i.id));
      // Then the first picture of every other business, so that changing tabs shows it at once.
      if (!fastLine()) return;
      for (const d of playDemos) if (!stop && d.slug !== slug) await Promise.all([fetchPic(playPic(d.slug, d.items[0].id)), fetchPic(figurePic(d.slug))]);
    })();
    return () => { stop = true; };
  }, [near, slug, only, passing]);

  useEffect(() => {
    const el = box.current;
    if (!tour || !el || calm()) return;
    const eye = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: "-35% 0px" });
    eye.observe(el);
    const stop = (e: Event) => { if (e.isTrusted) setTour(false); };
    // Swiping through the things is a choice too; scrolling the page past them is not.
    let x = 0, y = 0;
    const down = (e: TouchEvent) => { x = e.touches[0].clientX; y = e.touches[0].clientY; };
    const move = (e: TouchEvent) => { const dx = Math.abs(e.touches[0].clientX - x); if (dx > 12 && dx > Math.abs(e.touches[0].clientY - y)) setTour(false); };
    el.addEventListener("click", stop); el.addEventListener("keydown", stop);
    el.addEventListener("touchstart", down, { passive: true }); el.addEventListener("touchmove", move, { passive: true });
    return () => { eye.disconnect(); el.removeEventListener("click", stop); el.removeEventListener("keydown", stop); el.removeEventListener("touchstart", down); el.removeEventListener("touchmove", move); };
  }, [tour]);
  useEffect(() => {
    if (!tour || !seen || !near || !mayFetchAhead()) return;
    const next = playDemos[(playDemos.findIndex(d => d.slug === slug) + 1) % playDemos.length];
    let over = false, timer: ReturnType<typeof setTimeout>;
    const ready = Promise.all([fetchPic(playPic(next.slug, next.items[0].id)), fetchPic(figurePic(next.slug))]);
    const go = async () => {
      if (document.hidden || box.current?.querySelector(".ps-stage button:hover,:focus-visible")) { timer = setTimeout(go, 900); return; }
      await ready;
      if (!over) setSlug(next.slug);
    };
    timer = setTimeout(go, TOUR_EVERY);
    return () => { over = true; clearTimeout(timer); };
  }, [tour, seen, near, slug]);
  const demo = playBySlug(only ?? slug);
  const name = brand.trim();

  function onTab(event: KeyboardEvent<HTMLButtonElement>) {
    const i = playDemos.indexOf(demo), last = playDemos.length - 1;
    const next = { [FORWARD]: i + 1, ArrowDown: i + 1, [BACK]: i - 1, ArrowUp: i - 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const to = (next + playDemos.length) % playDemos.length;
    setSlug(playDemos[to].slug);
    (event.currentTarget.parentElement?.children[to] as HTMLElement | undefined)?.focus();
  }

  /** A sample site needs the free account: signed-out visitors get the sign-up window here, and the site right after it. */
  const ask = (next = demoSite(demo.slug)) => locked && askAccount({ next, name: demo.tab });

  if (only) return <div className="ps ps-one"><Stage key={demo.slug} demo={demo} name=""/></div>;
  return <div className="ps" ref={box} onClickCapture={e => {
    // A new tab leaves this page as it is.
    const href = (e.target as Element).closest("a")?.getAttribute("href");
    if (e.ctrlKey || e.metaKey || e.shiftKey || !href?.startsWith(demoSite(demo.slug))) return;
    if (ask(href)) e.preventDefault(); else setOpening(true);
  }}>
    {opening && <p className="ps-opening" role="status"><i aria-hidden="true"/>سایت {demo.tab} دارد باز می‌شود…</p>}
    <p className="ps-count"><strong>{nr(playDemos.length)} نوع سایت،</strong> هر کدام با ظاهر و امکانات خودش. کسب‌وکار خودت را بزن.</p>
    <div className={`ps-tabs${tour && seen ? " is-touring" : ""}`} role="tablist" aria-label="نوع سایت">
      {playDemos.map(d => <button key={d.slug} id={`ps-tab-${d.slug}`} type="button" role="tab" aria-selected={d === demo} aria-controls="ps-panel" tabIndex={d === demo ? 0 : -1} onKeyDown={onTab}
        onClick={e => { setSlug(d.slug); e.currentTarget.scrollIntoView({ block: "nearest", inline: "center", behavior: calm() ? "auto" : "smooth" }); }}>
        <span className="ps-kind" aria-hidden="true" style={coverColours(d.slug)}>
          <span className="ps-kind-site"><i/><Pic src={`/showcase/previews/${sampleFolder(d.slug)}-front.webp`} srcSet={`/showcase/previews/${sampleFolder(d.slug)}-front-s.webp 200w, /showcase/previews/${sampleFolder(d.slug)}-front.webp 400w`} sizes="(max-width:639px) 56px, 190px" alt="" width={400} height={620} loading="lazy" decoding="async"/></span>
          <Pic className="ps-kind-who" src={`/toons/${d.slug}-0-s.webp`} srcSet={`/toons/${d.slug}-0-xs.webp ${Math.floor(toons[d.slug as ToonName].layers[0].w / 4)}w, /toons/${d.slug}-0-s.webp ${Math.floor(toons[d.slug as ToonName].layers[0].w / 2)}w`} sizes="(max-width:639px) 50px, 110px" alt="" width={toons[d.slug as ToonName].layers[0].w} height={toons[d.slug as ToonName].layers[0].h} loading="lazy" decoding="async"/>
        </span>
        <span className="ps-kind-name"><b>{d.tab}</b><small>{d.does}</small></span></button>)}
    </div>
    {/* The finished sites come first: three real designs, each one tap away. The stage below is only a taste. */}
    <section className="ps-site" aria-labelledby="ps-site-title">
      <div className="ps-site-words">
        <h3 id="ps-site-title">سایت {demo.tab}، در سه طراحی</h3>
        <p>هر کدام چیدمان و حال‌وهوای خودش را دارد. یکی را بزن و مثل یک مشتری در آن بگرد.</p>
        <a href={demoSite(demo.slug)} className="ps-open">باز کردن سایت کامل <ArrowUpLeft size={20} aria-hidden="true"/></a>
        {locked && <p className="ps-lock"><Lock size={15} aria-hidden="true"/> با یک ثبت‌نام رایگان باز می‌شود</p>}
      </div>
      <ul className="ps-looks">{demoBySlug(demo.slug)?.looks.map((l, i) => <li key={`${demo.slug}-${i}`}><a href={demoSite(demo.slug, i + 1)}>
        <LookPic slug={demo.slug} look={i + 1}/>
        <span><b>سبک {nr(i + 1)}</b>{l.name}</span>
      </a></li>)}</ul>
    </section>
    <div className="ps-way">
      <p><b>نوع {nr(playDemos.indexOf(demo) + 1)} از {nr(playDemos.length)}: سایت {demo.tab}</b><span>این یک نمایش کوتاه است، نه خود سایت</span></p>
      <button type="button" onClick={() => setSlug(playDemos[(playDemos.indexOf(demo) + 1) % playDemos.length].slug)}>نوع بعدی <ChevronLeft size={17} aria-hidden="true"/></button>
      <a href={demoSite(demo.slug)}>باز کردن سایت کامل <ArrowUpLeft size={16} aria-hidden="true"/></a>
    </div>
    <div id="ps-panel" role="tabpanel" aria-labelledby={`ps-tab-${demo.slug}`} className="ps-panel"><Stage key={demo.slug} demo={demo} name={name} quiet={tour} site={demoSite(demo.slug)} locked={locked} onEnter={() => { if (!ask()) { setOpening(true); location.assign(demoSite(demo.slug)); } }}/></div>
    <div className="ps-foot">
      <label className="ps-name"><span>می‌خواهی با اسم خودت ببینی؟ بنویس تا روی تابلو برود</span>
        <input value={brand} onChange={e => setBrand(e.target.value)} maxLength={24} placeholder={`مثلاً ${demo.brand}`} autoComplete="organization" enterKeyHint="done" onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); }}/>
      </label>
      <Link prefetch={false} href={to(`/demo/?business=${demo.slug}${name ? `&name=${encodeURIComponent(name)}` : ""}`)} className="ps-own"><Palette size={17} aria-hidden="true"/> سه طراحی با اسم خودم</Link>
    </div>
  </div>;
}
