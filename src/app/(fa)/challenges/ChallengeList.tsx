"use client";

import { useState } from "react";
import type { Challenge } from "@/lib/challenges";

const fa = (n: number) => n.toLocaleString("fa-IR");
const isFa = (s: string) => /[\u0600-\u06FF]/.test(s);

export default function ChallengeList({ challenges }: { challenges: Challenge[] }) {
  const [picked, setPicked] = useState<Record<string, number>>({});
  const done = Object.keys(picked).length;
  const right = challenges.filter(c => picked[c.id] === c.answer).length;

  return (
    <>
      <div className="chl-score" aria-live="polite">
        {done === 0 ? "هنوز جوابی ندادی" : `${fa(right)} درست از ${fa(done)} جواب`}
        {done === challenges.length && <b> · {right === done ? "همه رو درست گفتی! 🏆" : "تموم شد 😎"}</b>}
      </div>
      <ol className="chl-list">
        {challenges.map((c, i) => {
          const p = picked[c.id];
          const shown = p !== undefined;
          return (
            <li key={c.id} id={c.id} className="chl-card">
              <div className="chl-top">
                <span className="chl-num">{fa(i + 1)}</span>
                <span className="free-tag" dir="ltr">{c.lang}</span>
                <a className="chl-link" href={`#${c.id}`} aria-label="لینک این چالش">#</a>
              </div>
              <h2>{c.title}</h2>
              <pre className="chl-code" dir="ltr"><code>{c.code}</code></pre>
              <div className="chl-opts" role="group" aria-label="گزینه‌ها">
                {c.options.map((o, j) => {
                  const state = !shown ? "" : j === c.answer ? "ok" : j === p ? "no" : "dim";
                  return (
                    <button key={o} type="button" className={state} disabled={shown}
                      onClick={() => setPicked(s => ({ ...s, [c.id]: j }))}>
                      <b>{"ABC"[j]}</b>
                      <span dir={isFa(o) ? "rtl" : "ltr"}>{o}</span>
                      {shown && j === c.answer && <i aria-label="درست">✅</i>}
                      {shown && j === p && j !== c.answer && <i aria-label="غلط">❌</i>}
                    </button>
                  );
                })}
              </div>
              {shown ? (
                <div className="chl-ans">
                  <strong>{p === c.answer ? "درست گفتی! 🎉" : `جواب درست: ${"ABC"[c.answer]}`}</strong>
                  <p>{c.explain}</p>
                  {c.fix && <p className="chl-fix">راه درست: <code dir="ltr">{c.fix}</code></p>}
                </div>
              ) : (
                <button type="button" className="chl-reveal" onClick={() => setPicked(s => ({ ...s, [c.id]: -1 }))}>
                  نمی‌دونم، جواب رو نشون بده
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}
