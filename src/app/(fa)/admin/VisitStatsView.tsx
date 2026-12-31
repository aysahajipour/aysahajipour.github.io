"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import type { Backend, VisitStats } from "@/lib/panel/types";
import { Empty, errorMessage, usePolling } from "@/app/_panel/ui";
import { nr, NUMBERS, percent } from "@/i18n/edition";

const count = (n: number) => nr(Math.round(n));
const ranges = [{ days: 1, label: "امروز" }, { days: 7, label: "۷ روز" }, { days: 30, label: "۳۰ روز" }, { days: 90, label: "۹۰ روز" }] as const;

/** 135 → "2 minutes and 15 seconds". */
export function fmtDuration(total: number): string {
  const s = Math.max(0, Math.round(total));
  if (s < 60) return `${count(s)} ثانیه`;
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  if (h) return m ? `${count(h)} ساعت و ${count(m)} دقیقه` : `${count(h)} ساعت`;
  return sec ? `${count(m)} دقیقه و ${count(sec)} ثانیه` : `${count(m)} دقیقه`;
}

const langNames: Record<string, string> = { fa: "فارسی", en: "انگلیسی", fr: "فرانسوی", ar: "عربی" };
const deviceNames: Record<string, string> = { mobile: "موبایل", tablet: "تبلت", desktop: "کامپیوتر" };
const pageNames: Record<string, string> = { "": "صفحه‌ی اصلی", "demo": "دموساز", "privacy": "حریم خصوصی", "terms": "شرایط استفاده", "free": "چیت‌شیت‌ها", "price": "محاسبه‌ی هزینه", "website": "راهنمای کسب‌وکارها", "guide": "راهنماها", "code": "کد ریل‌ها", "challenges": "چالش‌ها", "indian-masala": "دموی مشتری: رستوران Indian Masala" };

/** "/en/work/shop/" → "Work: shop (English)". */
export function pageLabel(path: string): string {
  const parts = path.split("/").filter(Boolean);
  let lang = "";
  if (parts[0] && parts[0] in langNames && parts[0] !== "fa") lang = langNames[parts.shift()!];
  // The samples carry their language at the end of their folder: showcase/clinic-en.
  const sample = parts[0] === "showcase" && /^(.+)-(en|fr|ar)$/.exec(parts[1] ?? "");
  if (sample) { parts[1] = sample[1]; lang = langNames[sample[2]]; }
  const rest = parts.join("/");
  let name = pageNames[rest];
  if (!name && parts[0] === "work") name = `نمونه‌کار: ${parts.slice(1).join("/")}`;
  if (!name && parts[0] === "showcase") name = `دموی ${parts[1] ?? ""}`;
  if (!name && parts[0] === "website") name = `راهنمای سایت: ${parts[1]}`;
  if (!name) name = path;
  return lang ? `${name} (${lang})` : name;
}

function dayLabel(day: string) {
  return new Date(`${day}T12:00:00Z`).toLocaleDateString(NUMBERS, { month: "short", day: "numeric", timeZone: "Asia/Tehran" });
}

export default function VisitStatsView({ api }: { api: Backend }) {
  const [days, setDays] = useState<number>(30);
  const [stats, setStats] = useState<VisitStats | null | undefined>(undefined);
  const [error, setError] = useState("");
  const supported = Boolean(api.adminVisitStats);

  const load = useCallback(async () => {
    if (!api.adminVisitStats) return;
    try { setStats(await api.adminVisitStats(days)); setError(""); }
    catch (e) { setError(errorMessage(e)); }
  }, [api, days]);
  useEffect(() => { void load(); }, [load]);
  usePolling(useCallback(() => { void load(); }, [load]), 60000, supported);

  const head = <div className="p-page-head p-page-head-row">
    <div><h1>آمار بازدید</h1><p>چند نفر به سایت سر زده‌اند، چند صفحه دیده‌اند و چقدر مانده‌اند.</p></div>
    {supported && <button type="button" className="p-btn p-btn-ghost" onClick={() => void load()}><RefreshCw size={16} /> به‌روزرسانی</button>}
  </div>;

  if (!supported) return <>{head}<section className="p-card"><Empty title="در حالت نمایشی آماری ثبت نمی‌شود" text="آمار بازدید وقتی کار می‌کند که پنل به Supabase وصل باشد." /></section></>;
  if (stats === null) return <>{head}<section className="p-card"><Empty title="آمار بازدید هنوز راه نیفتاده است"
    text="یک بار فایل supabase/visit-stats.sql را در Supabase (SQL Editor → New query → Run) اجرا کن. از همان لحظه بازدیدها شمرده می‌شوند و اینجا نمایش داده می‌شوند." /></section></>;

  const maxDaily = Math.max(1, ...(stats?.daily ?? []).map(d => d.visitors));
  const sumBy = <T,>(list: T[], key: (x: T) => number) => Math.max(1, list.reduce((a, x) => a + key(x), 0));

  return <>
    {head}
    <div className="p-toolbar">
      <div className="p-chips" role="group" aria-label="بازه‌ی زمانی">
        {ranges.map(r => <button key={r.days} type="button" className={days === r.days ? "on" : ""} aria-pressed={days === r.days} onClick={() => setDays(r.days)}>{r.label}</button>)}
      </div>
      {stats && <span className="p-live" role="status"><i aria-hidden="true" /> الان {count(stats.online_now)} نفر در سایت</span>}
    </div>
    {error && <p className="p-error" role="alert">{error}</p>}
    {stats === undefined ? <p className="p-muted">در حال بارگذاری…</p> : <>
      <div className="p-stats p-visit-stats">
        <div className="accent"><small>بازدیدکننده</small><strong>{count(stats.visitors)}</strong><span>{count(stats.new_visitors)} نفر بار اول</span></div>
        <div><small>دفعات بازدید</small><strong>{count(stats.sessions)}</strong><span>هر بار آمدن به سایت</span></div>
        <div><small>صفحه‌های دیده‌شده</small><strong>{count(stats.views)}</strong><span>{nr(stats.pages_per_session)} صفحه در هر بازدید</span></div>
        <div><small>میانگین ماندن در سایت</small><strong className="p-stat-time">{fmtDuration(stats.avg_session_seconds)}</strong><span>جمعاً {fmtDuration(stats.total_seconds)}</span></div>
        <div><small>رفتن با یک صفحه</small><strong>{percent(Math.round(stats.bounce_rate))}</strong><span>بازدیدهایی که فقط یک صفحه دیدند</span></div>
      </div>

      {stats.days > 1 && <section className="p-card">
        <div className="p-card-head"><h2>بازدیدکننده در هر روز</h2><small className="p-muted">امروز {count(stats.today_visitors)} نفر</small></div>
        <div className={`p-daily${stats.daily.length > 40 ? " dense" : ""}`} role="list" aria-label="بازدیدکننده در هر روز">
          {stats.daily.map(d => <div key={d.day} role="listitem" tabIndex={0} className="p-daily-col" aria-label={`${dayLabel(d.day)}: ${count(d.visitors)} بازدیدکننده، ${count(d.views)} صفحه`}>
            <span className="p-daily-tip" aria-hidden="true"><b>{dayLabel(d.day)}</b>{count(d.visitors)} بازدیدکننده · {count(d.views)} صفحه</span>
            <i style={{ height: `${(d.visitors / maxDaily) * 100}%` }} className={d.visitors ? "" : "zero"} />
          </div>)}
        </div>
        <div className="p-daily-axis" aria-hidden="true"><span>{dayLabel(stats.daily[0]?.day ?? "")}</span><span>بیشترین: {count(maxDaily)} نفر</span><span>{dayLabel(stats.daily[stats.daily.length - 1]?.day ?? "")}</span></div>
      </section>}

      <section className="p-card">
        <div className="p-card-head"><h2>صفحه‌های پربازدید</h2></div>
        {!stats.pages.length ? <Empty title="هنوز بازدیدی ثبت نشده" text="بعد از اولین بازدید، صفحه‌ها اینجا می‌آیند." /> :
          <div className="p-table-wrap"><table className="p-table p-table-static">
            <thead><tr><th>صفحه</th><th>دفعات دیدن</th><th>بازدیدکننده</th><th>میانگین ماندن</th></tr></thead>
            <tbody>{stats.pages.map(p => <tr key={p.path}>
              <td><strong>{pageLabel(p.path)}</strong><small><bdi dir="ltr">{p.path}</bdi></small></td>
              <td data-label="دفعات دیدن">{count(p.views)}</td>
              <td data-label="بازدیدکننده">{count(p.visitors)}</td>
              <td data-label="میانگین ماندن">{p.path.startsWith("/showcase/") ? <span className="p-muted">—</span> : fmtDuration(p.avg_seconds)}</td>
            </tr>)}</tbody>
          </table></div>}
      </section>

      <div className="p-visit-grid">
        <section className="p-card">
          <div className="p-card-head"><h2>از کجا آمده‌اند</h2></div>
          <Shares rows={stats.referrers.map(r => ({ key: r.host || "-", label: r.host || "مستقیم (تایپ آدرس، بوکمارک یا اپ)", value: r.visitors, ltr: Boolean(r.host) }))} total={sumBy(stats.referrers, r => r.visitors)} />
        </section>
        <section className="p-card">
          <div className="p-card-head"><h2>دستگاه</h2></div>
          <Shares rows={stats.devices.map(d => ({ key: d.device, label: deviceNames[d.device] ?? d.device, value: d.visitors }))} total={sumBy(stats.devices, d => d.visitors)} />
          <div className="p-card-head p-card-head-sub"><h2>زبان سایت</h2></div>
          <Shares rows={stats.languages.map(l => ({ key: l.lang, label: langNames[l.lang] ?? l.lang, value: l.visitors }))} total={sumBy(stats.languages, l => l.visitors)} />
        </section>
      </div>
      <p className="p-muted p-visit-note">{stats.own_browsers !== undefined
        ? <>بازدیدهای خودت در این آمار نیست ({count(stats.own_browsers)} مرورگر کنار گذاشته شده). مرورگر یا گوشی دیگری هم داری؟ یک بار در آن وارد همین پنل شو تا بازدیدهای قبلی‌اش هم حذف شود.</>
        : <>بازدیدهای تازه‌ی خودت از همین مرورگر شمرده نمی‌شوند.</>}</p>
      <p className="p-muted p-visit-note">زمان ماندن فقط وقتی حساب می‌شود که صفحه واقعاً روی صفحه‌نمایش باز باشد. نام، IP و کوکی ذخیره نمی‌شود.</p>
    </>}
  </>;
}

function Shares({ rows, total }: { rows: { key: string; label: string; value: number; ltr?: boolean }[]; total: number }) {
  if (!rows.length) return <p className="p-muted">هنوز داده‌ای نیست.</p>;
  return <ul className="p-shares">{rows.map(r => {
    const pct = (r.value / total) * 100;
    return <li key={r.key}>
      <span dir={r.ltr ? "ltr" : undefined}>{r.label}</span>
      <i><em style={{ width: `${pct}%` }} /></i>
      <b>{count(r.value)} <small>({percent(Math.round(pct))})</small></b>
    </li>;
  })}</ul>;
}
