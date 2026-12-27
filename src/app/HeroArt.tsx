import type { Locale } from "@/i18n/config";
import "./hero-art.css";

/* Drawings of what the sample sites do, in the site's own colours (--a is the scene's colour). One element of each lights up. */
type Seat = [x: number, y: number];
const around = (x: number, y: number, n: number, r: number): Seat[] =>
  Array.from({ length: n }, (_, i) => [x + Math.cos((i / n + 1 / 8) * Math.PI * 2) * r, y + Math.sin((i / n + 1 / 8) * Math.PI * 2) * r]);
const tables: { x: number; y: number; r: number; seats: number; busy?: boolean; mine?: boolean }[] = [
  { x: 42, y: 36, r: 13, seats: 4, busy: true }, { x: 112, y: 32, r: 13, seats: 4 }, { x: 278, y: 34, r: 13, seats: 4, busy: true },
  { x: 48, y: 104, r: 13, seats: 4 }, { x: 122, y: 102, r: 13, seats: 4, busy: true }, { x: 276, y: 106, r: 13, seats: 4 },
  { x: 198, y: 68, r: 22, seats: 4, mine: true },
];

/** A dining room from above; the table that was just booked glows. */
export function SeatPlan({ fill = false }: { fill?: boolean }) {
  return <svg className="ha" viewBox="0 0 320 136" preserveAspectRatio={fill ? "xMidYMid slice" : "xMidYMid meet"} aria-hidden="true">
    {tables.map(t => <g key={`${t.x}-${t.y}`} className={t.mine ? "ha-mine" : t.busy ? "ha-busy" : "ha-free"}>
      {t.mine && <circle className="ha-ring" cx={t.x} cy={t.y} r={t.r + 20}/>}
      {around(t.x, t.y, t.seats, t.r + (t.mine ? 11 : 8)).map(([x, y], i) => <circle key={i} className="ha-seat" cx={x.toFixed(1)} cy={y.toFixed(1)} r={t.mine ? 6 : 4.2}/>)}
      <circle className="ha-table" cx={t.x} cy={t.y} r={t.r}/>
      {t.mine && <path className="ha-tick" d={`M${t.x - 8} ${t.y}l6 6 11-12`}/>}
    </g>)}
  </svg>;
}

const days: Record<Locale, string[]> = { fa: ["ش", "ی", "د", "س", "چ", "پ"], en: ["Mo", "Tu", "We", "Th", "Fr", "Sa"], fr: ["Lu", "Ma", "Me", "Je", "Ve", "Sa"], ar: ["س", "ح", "ن", "ث", "ر", "خ"] };
const hours: Record<Locale, string[]> = { fa: ["۹", "۱۳", "۱۷"], en: ["9", "1", "5"], fr: ["9 h", "13 h", "17 h"], ar: ["9", "1", "5"] };
const taken = ["0-0", "1-1", "2-0", "3-2", "4-0", "4-1", "5-2", "0-2"];

/** A week of visiting hours; the slot that was just taken glows. */
export function Week({ lang }: { lang: Locale }) {
  const rtl = lang === "fa" || lang === "ar";
  return <svg className="ha" viewBox="0 0 320 136" aria-hidden="true">
    {days[lang].map((day, c) => {
      const x = 14 + (rtl ? 5 - c : c) * 49.5;
      return <g key={day}>
        <text className="ha-day" x={x + 22} y="20">{day}</text>
        {hours[lang].map((hour, r) => {
          const mine = c === 2 && r === 2;
          return <g key={hour} className={mine ? "ha-mine" : taken.includes(`${c}-${r}`) ? "ha-busy" : "ha-free"}>
            <rect className="ha-table" x={x} y={31 + r * 34} width="44" height="27" rx="8"/>
            <text x={x + 22} y={49.5 + r * 34}>{hour}</text>
          </g>;
        })}
      </g>;
    })}
  </svg>;
}

const line = "M12 112C40 108 48 88 76 92S116 78 140 82 178 54 204 60 246 34 292 26";
/** Orders of the month; the newest one glows at the end of the line. */
export function Sales() {
  return <svg className="ha" viewBox="0 0 320 136" aria-hidden="true">
    <defs><linearGradient id="ha-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--a)" stopOpacity=".5"/><stop offset="1" stopColor="var(--a)" stopOpacity="0"/></linearGradient></defs>
    {[28, 56, 84, 112].map(y => <path key={y} className="ha-grid" d={`M12 ${y}H308`}/>)}
    <path className="ha-area" d={`${line}V124H12Z`} fill="url(#ha-area)"/>
    <path className="ha-line" d={line} pathLength={1}/>
    <g className="ha-mine"><circle className="ha-ring" cx="292" cy="26" r="13"/><circle className="ha-dot" cx="292" cy="26" r="6"/></g>
  </svg>;
}
