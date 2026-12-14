"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpLeft, RotateCcw, Sparkles } from "lucide-react";
import type { Dictionary } from "@/i18n";
import "./pixel-lab.css";

const size = 20;
const patterns = {
  yeksel: ["110000000011", "011000000110", "001100001100", "000110011000", "000011110000", "000001100000", "000001100000", "000001100000", "000001100000", "000001100000", "000001100000", "000001100000"],
  spark: ["000001100000", "000001100000", "000001100000", "000101101000", "000011110000", "111111111111", "111111111111", "000011110000", "000101101000", "000001100000", "000001100000", "000001100000"],
  heart: ["000000000000", "001100011000", "011110111100", "111111111110", "111111111110", "111111111110", "011111111100", "001111111000", "000111110000", "000011100000", "000001000000", "000000000000"],
} as const;
type Pattern = keyof typeof patterns;
const colors = ["#AD5CFF", "#4587FF", "#27E6F5", "#FF66AC", "#62F5A5"].map(value => ({ value }));
function pixels(pattern: Pattern, color: string) {
  const source = patterns[pattern];
  return Array.from({ length: size * size }, (_, index) => {
    const row = Math.floor(index / size);
    const column = index % size;
    return source[Math.floor(row * source.length / size)][Math.floor(column * source[0].length / size)] === "1" ? color : "";
  });
}

export default function PixelLab({ t, demoHref }: { t: Dictionary["pixelLab"]; demoHref: string }) {
  const [cells, setCells] = useState<string[]>(() => pixels("yeksel", colors[0].value));
  const [color, setColor] = useState(colors[0].value);
  const [pattern, setPattern] = useState<Pattern>("yeksel");
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem("yeksel-pixel-color");
    if (saved && colors.some(item => item.value === saved)) {
      setColor(saved);
      setCells(pixels("yeksel", saved));
    }
  }, []);

  /** Touch pointers stay captured by the element they started on, so work out the cell from the coordinates (gaps snap to the nearest cell). */
  function paintAt(x: number, y: number) {
    const cellsEl = canvasRef.current?.children;
    if (!cellsEl || cellsEl.length < 2) return;
    const first = cellsEl[0].getBoundingClientRect();
    const pitch = cellsEl[1].getBoundingClientRect().left - first.left || first.width;
    const step = Math.abs(pitch);
    const rtl = pitch < 0;
    const col = Math.round(((rtl ? first.right - x : x - first.left) - first.width / 2) / step);
    const row = Math.round((y - first.top - first.height / 2) / step);
    if (col < 0 || row < 0 || col >= size || row >= size) return;
    paint(row * size + col);
  }
  /** Fast swipes skip cells between move events, so paint along the segment from the previous point. */
  function strokeTo(x: number, y: number) {
    const from = last.current ?? { x, y };
    const steps = Math.max(1, Math.ceil(Math.hypot(x - from.x, y - from.y) / 6));
    for (let i = 1; i <= steps; i++) paintAt(from.x + (x - from.x) * i / steps, from.y + (y - from.y) * i / steps);
    last.current = { x, y };
  }
  function paint(index: number) { setCells(current => { if (current[index] === color) return current; const next = [...current]; next[index] = color; return next; }); }
  function choosePattern(next: Pattern) { setPattern(next); setCells(pixels(next, color)); }
  function chooseColor(next: string) {
    setColor(next);
    setCells(current => current.map(cell => cell ? next : ""));
    window.localStorage.setItem("yeksel-pixel-color", next);
    window.dispatchEvent(new CustomEvent("yeksel-pixel-color", { detail: next }));
  }

  return <section className="pixel-lab" id="pixel-lab" aria-labelledby="pixel-lab-title">
    <div className="v2-wrap"><div className="v2-section-label"><span aria-hidden="true">09 / PIXEL LAB</span><span>{t.label}</span></div>
      <div className="pixel-lab-grid"><div className="pixel-lab-copy"><span className="pixel-lab-kicker"><Sparkles size={15}/> {t.kicker}</span><h2 id="pixel-lab-title">{t.titleA}<br/><em>{t.titleB}</em></h2><p>{t.body}</p><div className="pixel-lab-controls"><span>{t.choosePattern}</span><div>{(["yeksel", "spark", "heart"] as Pattern[]).map((item) => <button type="button" key={item} aria-pressed={pattern === item} className={pattern === item ? "active" : ""} onClick={() => choosePattern(item)}>{t.patterns[item]}</button>)}</div></div><div className="pixel-color-controls"><span>{t.colorHint}</span><div>{colors.map(({ value }, ci) => { const name = t.colors[ci]; return <button type="button" key={value} aria-label={name} title={name} aria-pressed={color === value} className={color === value ? "active" : ""} style={{ backgroundColor: value }} onClick={() => chooseColor(value)}/>; })}</div></div><Link prefetch={false} href={demoHref} className="pixel-lab-link">{t.cta} <ArrowUpLeft size={18}/></Link></div>
      <div className="pixel-lab-stage"><div className="pixel-lab-top"><span>◈ &nbsp; YEKSEL.PIXEL / PLAYGROUND</span><span>20 × 20</span></div><div ref={canvasRef} className="pixel-canvas" role="img" aria-label={t.canvasAria}
        onPointerDown={event => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); drawing.current = true; last.current = { x: event.clientX, y: event.clientY }; paintAt(event.clientX, event.clientY); }}
        onPointerMove={event => { if (drawing.current) strokeTo(event.clientX, event.clientY); }}
        onPointerUp={() => { drawing.current = false; }} onPointerCancel={() => { drawing.current = false; }}>
        {cells.map((value, index) => <span key={index} className={value ? "filled" : ""} style={value ? { backgroundColor: value, boxShadow: `0 0 10px ${value}55` } : undefined}/>)}</div><div className="pixel-lab-bottom"><span>◉ &nbsp; HOVER / DRAW / EXPLORE</span><button type="button" onClick={() => setCells(Array(size * size).fill(""))}><RotateCcw size={15}/> {t.clear}</button></div></div></div>
    </div>
  </section>;
}
