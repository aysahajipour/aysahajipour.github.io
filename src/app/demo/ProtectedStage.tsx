"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpLeft, EyeOff, ShieldCheck } from "lucide-react";
import "./protected-stage.css";

type Reason = "away" | "capture" | "print" | "tamper";

const messages: Record<Reason, { title: string; text: string }> = {
  away: { title: "پیش‌نمایش موقتاً پنهان شد", text: "وقتی صفحه از دید خارج می‌شود، دمو پنهان می‌ماند. برای ادامهٔ ویرایش روی صفحه کلیک کنید." },
  capture: { title: "این دمو برای ثبت تصویر نیست", text: "پیش‌نمایش فقط برای دیدن و آزمودن است. نسخهٔ کامل و بدون نشان، پس از سفارش ساخته و تحویل می‌شود." },
  print: { title: "چاپ و ذخیرهٔ دمو در دسترس نیست", text: "اگر این طرح را دوست دارید، همین تنظیمات را برای ساخت سایت واقعی بفرستید." },
  tamper: { title: "نشان پیش‌نمایش تغییر کرده است", text: "پیش‌نمایش بدون نشان «نسخهٔ نمایشی» نمایش داده نمی‌شود. صفحه را دوباره بارگذاری کنید." },
};

/** Draws the single, large, faint watermark with the page's own font and hands it to CSS as a data: URL (allowed by the CSP). */
function drawMark(brand: string, code: string) {
  const canvas = document.createElement("canvas");
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const w = 900, h = 420;
  canvas.width = w * ratio; canvas.height = h * ratio;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.scale(ratio, ratio);
  ctx.translate(w / 2, h / 2);
  ctx.rotate(-0.22);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.direction = "rtl";
  ctx.shadowColor = "rgba(0,0,0,0.22)";
  ctx.shadowBlur = 12;
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.font = "900 104px 'Vazirmatn Variable', Tahoma, sans-serif";
  ctx.fillText("نسخهٔ نمایشی", 0, -24);
  ctx.shadowBlur = 0;
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(0,0,0,0.14)";
  ctx.strokeText("نسخهٔ نمایشی", 0, -24);
  ctx.font = "700 24px 'Vazirmatn Variable', Tahoma, sans-serif";
  ctx.fillText(`AISA / DEV  •  ${brand.slice(0, 24)}  •  ${code}`, 0, 64);
  return canvas.toDataURL("image/png");
}

function sessionCode() {
  const day = new Intl.DateTimeFormat("fa-IR", { month: "2-digit", day: "2-digit" }).format(new Date());
  return `${Math.random().toString(36).slice(2, 7).toUpperCase()} • ${day}`;
}

export default function ProtectedStage({ brand, device, children }: { brand: string; device: "desktop" | "mobile"; children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const [tile, setTile] = useState("");
  const [code, setCode] = useState("");
  const [reason, setReason] = useState<Reason | null>(null);
  const reasonRef = useRef<Reason | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const shield = useCallback((next: Reason, ms?: number) => {
    if (reasonRef.current === "tamper") return;
    reasonRef.current = next;
    setReason(next);
    window.clearTimeout(timer.current);
    if (ms) timer.current = window.setTimeout(() => { if (reasonRef.current === next) { reasonRef.current = null; setReason(null); } }, ms);
  }, []);
  const release = useCallback(() => {
    if (reasonRef.current === "tamper") return;
    reasonRef.current = null;
    setReason(null);
  }, []);

  useEffect(() => { setCode(sessionCode()); }, []);
  useEffect(() => {
    if (!code) return;
    let alive = true;
    const paint = () => { if (alive) setTile(drawMark(brand || "DEMO", code)); };
    paint();
    document.fonts?.ready.then(paint);
    return () => { alive = false; };
  }, [brand, code]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const block = (event: Event) => event.preventDefault();
    const stageEvents = ["contextmenu", "copy", "cut", "dragstart", "selectstart"];
    stageEvents.forEach(name => stage.addEventListener(name, block));

    const onKey = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      const mod = event.ctrlKey || event.metaKey;
      if (key === "printscreen" || (event.metaKey && event.shiftKey && ["3", "4", "5", "s"].includes(key))) {
        shield("capture", 4000);
        navigator.clipboard?.writeText("پیش‌نمایش دمو قابل ذخیره نیست. برای سفارش: aysahajipour.github.io/demo").catch(() => {});
      } else if (mod && (key === "p" || key === "s")) {
        event.preventDefault();
        shield(key === "p" ? "print" : "capture", 3500);
      }
    };
    const onVisibility = () => { if (document.hidden) shield("away"); };
    const onBlur = () => shield("away");
    const onFocus = () => { if (reasonRef.current === "away") release(); };
    const onPrint = () => shield("print", 3000);

    window.addEventListener("keydown", onKey, true);
    window.addEventListener("keyup", onKey, true);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    window.addEventListener("beforeprint", onPrint);

    // The watermark must stay attached and visible; otherwise the preview is hidden.
    const check = window.setInterval(() => {
      const mark = markRef.current;
      if (!mark || !mark.isConnected) return shield("tamper");
      const css = getComputedStyle(mark);
      if (css.display === "none" || css.visibility !== "visible" || Number(css.opacity) < 0.5 || css.backgroundImage === "none" && tile) shield("tamper");
    }, 1500);

    return () => {
      stageEvents.forEach(name => stage.removeEventListener(name, block));
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("keyup", onKey, true);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("beforeprint", onPrint);
      window.clearInterval(check);
    };
  }, [shield, release, tile]);

  const msg = reason ? messages[reason] : null;

  return <div ref={stageRef} className={`ps ps-${device}${reason ? " ps-shielded" : ""}${reason === "tamper" ? " ps-tampered" : ""}`} onPointerDown={() => { if (reasonRef.current === "away") release(); }}>
    <div className="ps-frame">
      <div className="ps-chrome" aria-hidden="true"><span className="ps-dots"><i /><i /><i /></span><span className="ps-url"><ShieldCheck size={12} /> {brand ? `${brand} — ` : ""}نسخهٔ نمایشی</span></div>
      <div className="ps-viewport">
        <div className="ps-scroll" tabIndex={0} aria-label="پیش‌نمایش زندهٔ سایت">
          <div className="ps-content">{children}</div>
        </div>
        <div ref={markRef} className="ps-mark" aria-hidden="true" style={tile ? { backgroundImage: `url("${tile}")` } : undefined} />
      </div>
      <div className="ps-ribbon"><span><b>DEMO</b> این صفحه فقط برای دیدن است؛ ذخیره، چاپ و استفاده از آن ممکن نیست.</span><a href="#request">سفارش همین طرح <ArrowUpLeft size={15} /></a></div>
      {msg && <div className="ps-shield" role="alert">
        <EyeOff size={30} />
        <strong>{msg.title}</strong>
        <p>{msg.text}</p>
        <a href="#request" className="ps-order">سفارش همین طرح <ArrowUpLeft size={16} /></a>
      </div>}
    </div>
  </div>;
}
