import type { ReactNode } from "react";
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

const box = (children: ReactNode) => <svg className="ha" viewBox="0 0 320 136" aria-hidden="true">{children}</svg>;

/** Products on a shelf; one is in the basket. */
export function Shelf() {
  const item = (x: number, mine = false) => <g key={x} className={mine ? "ha-mine" : "ha-free"}>
    <rect className="ha-table" x={x} y="44" width="34" height="52" rx="9"/><rect className="ha-table" x={x + 11} y="28" width="12" height="16" rx="3"/>
    <path className="ha-mark" d={`M${x + 9} 64h16M${x + 9} 73h10`}/>
  </g>;
  return box(<>
    <path className="ha-stroke" d="M18 97H302"/>
    {[34, 88].map(x => item(x))}{item(142, true)}
    {[196, 250].map(x => <g key={x} className="ha-free"><rect className="ha-table" x={x} y="62" width="38" height="34" rx="9"/><rect className="ha-table" x={x + 4} y="52" width="30" height="11" rx="4"/><path className="ha-mark" d={`M${x + 10} 79h18`}/></g>)}
    {[34, 88, 142, 196, 250].map(x => <rect key={x} className="ha-dim" x={x + 2} y="108" width={x === 142 ? 34 : 28} height="6" rx="3"/>)}
  </>);
}

/** A dressing-table mirror with its lights on. */
export function Mirror() {
  return box(<>
    <path className="ha-stroke" d="M70 120H250"/>
    <g className="ha-mine"><circle className="ha-ring" cx="160" cy="62" r="52"/>{around(160, 62, 14, 52).map(([x, y], i) => <circle key={i} className="ha-seat" cx={x.toFixed(1)} cy={y.toFixed(1)} r="4.6"/>)}</g>
    <circle className="ha-table" cx="160" cy="62" r="39"/><path className="ha-shine" d="M138 74l28-30M152 82l30-32"/>
    <g className="ha-free"><rect className="ha-table" x="82" y="88" width="16" height="31" rx="4"/><rect className="ha-table" x="86" y="74" width="8" height="14" rx="3"/><rect className="ha-table" x="222" y="98" width="30" height="21" rx="6"/><rect className="ha-table" x="226" y="90" width="22" height="9" rx="3"/></g>
  </>);
}

/** Streets and plots from above, with a pin on the home that was found. */
export function PlotMap() {
  return box(<>
    <path className="ha-road" d="M-4 50H324M-4 104H324M74 -4V140M168 -4V140M250 -4 238 140"/>
    {[[8, 8, 54, 30], [88, 8, 32, 30], [126, 8, 30, 30], [182, 8, 54, 30], [262, 8, 48, 30], [8, 62, 24, 30], [38, 62, 24, 30], [182, 62, 48, 30], [258, 62, 52, 30], [8, 116, 54, 30], [88, 116, 68, 30], [182, 116, 46, 30], [256, 116, 54, 30]].map(([x, y, w, h]) => <rect key={`${x}-${y}`} className="ha-plot" x={x} y={y} width={w} height={h} rx="5"/>)}
    <g className="ha-mine"><rect className="ha-ring" x="86" y="61" width="70" height="32" rx="6"/><path className="ha-dot" d="M121 78c-13-16-17-22-17-30a17 17 0 0 1 34 0c0 8-4 14-17 30Z"/><path className="ha-tick" d="M113 48l6 6 10-11"/></g>
  </>);
}

/** Steps up to the next level. */
export function Levels() {
  return box(<>
    {[0, 1, 2, 3, 4].map(i => <g key={i} className={i === 3 ? "ha-mine" : i < 3 ? "ha-busy" : "ha-free"}><rect className="ha-table" x={30 + i * 54} y={98 - i * 18} width="44" height={26 + i * 18} rx="8"/>{i < 3 && <path className="ha-tick ha-done" d={`M${45 + i * 54} ${112 - i * 18}l5 5 9-10`}/>}</g>)}
    <path className="ha-path" d="M52 84 106 66 160 48 214 30"/><g className="ha-mine"><circle className="ha-ring" cx="214" cy="26" r="12"/><circle className="ha-dot" cx="214" cy="26" r="6"/></g>
  </>);
}

/** A hotel at night; one room has its light on. */
export function Rooms() {
  return box(<>
    <path className="ha-moon" d="M276 18a17 17 0 1 0 14 27 14 14 0 0 1-14-27Z"/>{[[30, 26], [62, 52], [40, 84], [292, 78], [262, 66]].map(([x, y]) => <circle key={x} className="ha-star" cx={x} cy={y} r="1.6"/>)}
    <rect className="ha-table" x="88" y="14" width="146" height="112" rx="10"/><path className="ha-stroke" d="M18 126H302"/>
    {[0, 1, 2].flatMap(r => [0, 1, 2, 3].map(c => <g key={`${r}${c}`} className={r === 1 && c === 2 ? "ha-mine" : "ha-pane"}><rect className="ha-table" x={102 + c * 32} y={26 + r * 30} width="22" height="20" rx="4"/></g>))}
    <path className="ha-door" d="M150 126v-10a11 11 0 0 1 22 0v10Z"/>
  </>);
}

/** The rings of a day's training and the heartbeat behind them. */
export function Rings() {
  const ring = (r: number, share: number, name: string) => <><circle className="ha-track" cx="160" cy="68" r={r}/><circle className={`ha-arc ${name}`} cx="160" cy="68" r={r} pathLength={1} strokeDasharray={`${share} 1`} transform="rotate(-90 160 68)"/></>;
  return box(<>
    <path className="ha-pulse" d="M6 68H52l9-22 13 44 10-32 6 10H98M222 68h12l9-26 13 48 10-32 6 10h42"/>
    {ring(52, .82, "ha-arc-a")}{ring(38, .64, "ha-arc-b")}{ring(24, .9, "ha-arc-c")}
    <circle className="ha-dot-a" cx="160" cy="68" r="6"/>
  </>);
}

/** Scales in balance. */
export function Scales() {
  return box(<>
    <path className="ha-line2" d="M160 26V112M132 116h56M84 40H236"/>
    <g className="ha-mine"><circle className="ha-dot" cx="160" cy="26" r="7"/></g>
    {[84, 236].map(x => <g key={x}><path className="ha-line3" d={`M${x} 40 ${x - 27} 82M${x} 40 ${x + 27} 82`}/><path className="ha-pan" d={`M${x - 32} 82h64a32 20 0 0 1-64 0Z`}/></g>)}
  </>);
}

/** A room with its lamp on. */
export function Room() {
  return box(<>
    <path className="ha-cone" d="M200 50 168 118H262L230 50Z"/><path className="ha-stroke" d="M18 118H302"/>
    <rect className="ha-table" x="34" y="18" width="58" height="42" rx="6"/><path className="ha-stroke" d="M63 18V60M34 39H92"/>
    <g className="ha-free"><rect className="ha-table" x="48" y="72" width="104" height="30" rx="10"/><rect className="ha-table" x="38" y="84" width="22" height="26" rx="8"/><rect className="ha-table" x="140" y="84" width="22" height="26" rx="8"/><rect className="ha-table" x="56" y="92" width="88" height="18" rx="6"/></g>
    <path className="ha-stroke" d="M215 50V116M203 117h24"/><g className="ha-mine"><path className="ha-dot" d="M203 24h24l10 27h-44Z"/></g>
    <rect className="ha-table" x="262" y="92" width="24" height="25" rx="5"/><path className="ha-leaf" d="M274 92c-2-18-14-22-18-23 0 12 6 21 18 23Zm0 0c1-22 12-30 18-32 1 15-5 28-18 32Z"/>
  </>);
}
