"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpLeft, EyeOff, ShieldCheck } from "lucide-react";
import "./protected-stage.css";

type Reason = "away" | "capture" | "print" | "tamper";

const messages: Record<Reason, { title: string; text: string }> = {
  away: { title: "پیش‌نمایش موقتاً پنهان شد", text: "وقتی صفحه از دید خارج می‌شود، دمو پنهان می‌ماند. برای ادامهٔ ویرایش روی صفحه کلیک کنید." },
  capture: { title: "این دمو برای ثبت تصویر نیست", text: "پیش‌نمایش فقط برای دیدن و آزمودن است. نسخهٔ کامل و بدون نشان، پس از سفارش ساخته و تحویل می‌شود." },
  print: { title: "چاپ و ذخیرهٔ دمو در دسترس نیست", text: "اگر این طرح را دوست دارید، همین تنظیمات را برای ساخت سایت واقعی بفرستید." },
  tamper: { title: "نشان پیش‌نمایش تغییر کرده است", text: "پیش‌نمایش بدون نشان استودیو نمایش داده نمی‌شود. صفحه را دوباره بارگذاری کنید." },
};

/** Draws a quiet, centred studio mark (spaced "PREVIEW", hairline, studio name, visit code)
 *  with the page's own font and hands it to CSS as a data: URL (allowed by the CSP). */
function drawMark(_brand: string, code: string) {
  const canvas = document.createElement("canvas");
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const w = 760, h = 260;
  canvas.width = w * ratio; canvas.height = h * ratio;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  ctx.scale(ratio, ratio);
  ctx.translate(w / 2, h / 2);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(0,0,0,0.18)";
  ctx.shadowBlur = 10;
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  const spaced = (text: string) => text.split("").join("\u200A\u2009");
  ctx.font = "250 68px 'Vazirmatn Variable', 'Helvetica Neue', Arial, sans-serif";
  ctx.fillText(spaced("PREVIEW"), 0, -30);
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(-70, 26); ctx.lineTo(70, 26); ctx.stroke();
  ctx.font = "600 14px 'Vazirmatn Variable', 'Helvetica Neue', Arial, sans-serif";
  ctx.fillText(spaced("LIMESTACK.DEV"), 0, 56);
  ctx.font = "500 10px 'Vazirmatn Variable', 'Helvetica Neue', Arial, sans-serif";
  ctx.fillStyle = "rgba(255,255,255,0.4)";
  ctx.fillText(code, 0, 84);
  return canvas.toDataURL("image/png");
}

function sessionCode() {
  const day = new Intl.DateTimeFormat("en-GB", { month: "2-digit", day: "2-digit" }).format(new Date());
  return `${Math.random().toString(36).slice(2, 7).toUpperCase()} · ${day}`;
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
        navigator.clipboard?.writeText(`پیش‌نمایش دمو قابل ذخیره نیست. برای سفارش: ${window.location.host}/demo`).catch(() => {});
      } else if (mod && (key === "p" || key === "s")) {
        event.preventDefault();
        shield(key === "p" ? "print" : "capture", 3500);
      }
    };
    const onVisibility = () => { if (document.hidden) shield("away"); };
    // Native colour pickers and file dialogs blur the window: don't hide the preview for those.
    const onBlur = () => {
      const active = document.activeElement;
      if (active instanceof HTMLInputElement && (active.type === "color" || active.type === "file")) return;
      shield("away");
    };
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
      <div className="ps-chrome" aria-hidden="true"><span className="ps-dots"><i /><i /><i /></span><span className="ps-url"><ShieldCheck size={12} /> {brand ? `${brand} · ` : ""}پیش‌نمایش</span></div>
      <div className="ps-viewport">
        <div className="ps-scroll" tabIndex={0} aria-label="پیش‌نمایش زندهٔ سایت">
          <div className="ps-content">{children}</div>
        </div>
        <div ref={markRef} className="ps-mark" aria-hidden="true" style={tile ? { backgroundImage: `url("${tile}")` } : undefined} />
      </div>
      <div className="ps-ribbon"><span>پیش‌نمایش اختصاصی طرح شما در <b>LIMESTACK.DEV</b></span><a href="#request">سفارش همین طرح <ArrowUpLeft size={15} /></a></div>
      {msg && <div className="ps-shield" role="alert">
        <EyeOff size={30} />
        <strong>{msg.title}</strong>
        <p>{msg.text}</p>
        <a href="#request" className="ps-order">سفارش همین طرح <ArrowUpLeft size={16} /></a>
      </div>}
    </div>
  </div>;
}
