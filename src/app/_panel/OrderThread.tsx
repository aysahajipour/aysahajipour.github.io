"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import type { Backend, Message } from "@/lib/panel/types";
import { errorMessage, fmtDate } from "./ui";
import { NUMBERS } from "@/i18n/edition";

/** Conversation about one order, shared by the customer and admin panels. */
export default function OrderThread({ api, orderId, asAdmin, closed, onSent }: {
  api: Backend; orderId: string; asAdmin: boolean;
  /** Why the composer is hidden (e.g. the order was delivered); undefined keeps it open. */
  closed?: string;
  /** Called after a message was sent, so the panel can reload the order (its activity time changed). */
  onSent?: () => void;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // Screen readers hear one short line when the other side writes, not the whole list again.
  const [announce, setAnnounce] = useState("");
  const known = useRef<Set<string> | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { known.current = null; setAnnounce(""); }, [orderId]);

  const load = useCallback(async () => {
    try {
      const list = await api.messages(orderId);
      const seen = known.current;
      const incoming = seen ? list.filter(m => !seen.has(m.id) && m.from_admin !== asAdmin).length : 0;
      known.current = new Set(list.map(m => m.id));
      setMessages(list);
      setError("");
      if (incoming) setAnnounce(`${incoming.toLocaleString(NUMBERS)} پیام تازه از ${asAdmin ? "مشتری" : "آیسا حاجی‌پور"}`);
    } catch (e) { setError(errorMessage(e)); }
  }, [api, orderId, asAdmin]);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => { if (document.visibilityState === "visible") void load(); }, 20000);
    return () => window.clearInterval(timer);
  }, [load]);
  useEffect(() => { endRef.current?.scrollIntoView({ block: "nearest" }); }, [messages.length]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const text = body.trim();
    if (!text || busy) return;
    setBusy(true); setError("");
    try { await api.sendMessage(orderId, text); setBody(""); await load(); onSent?.(); } catch (err) { setError(errorMessage(err)); }
    setBusy(false);
  }

  return <section className="p-card p-thread" aria-label="پیام‌ها">
    <h2 className="p-h3">پیام‌ها</h2>
    <p className="p-sr" role="status">{announce}</p>
    <div className="p-thread-list">
      {messages.length === 0 && <p className="p-muted">{asAdmin ? "هنوز پیامی رد و بدل نشده. سؤال یا توضیحت را برای مشتری بنویس." : "هر سؤال یا توضیحی درباره‌ی این سفارش داری همین‌جا بنویس."}</p>}
      {messages.map(m => {
        const mine = m.from_admin === asAdmin;
        return <div key={m.id} className={`p-msg ${mine ? "mine" : ""}`}>
          <small>{m.from_admin ? "آیسا حاجی‌پور" : !asAdmin ? "شما" : m.sender_id ? "مشتری" : "مشتری (حساب حذف شده)"} · {fmtDate(m.created_at)}</small>
          <p dir="auto">{m.body}</p>
        </div>;
      })}
      <div ref={endRef} />
    </div>
    {closed ? <p className="p-muted">{closed}</p> : <form className="p-thread-form" onSubmit={send}>
      <textarea rows={2} value={body} maxLength={2000} onChange={e => setBody(e.target.value)} placeholder="پیامت را بنویس…" aria-label="متن پیام" dir="auto"
        onKeyDown={e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) void send(e); }} />
      <button type="submit" className="p-btn p-btn-primary" disabled={busy || !body.trim()} aria-label="ارسال پیام"><Send size={17} /> ارسال</button>
    </form>}
    {error && <p className="p-error" role="alert">{error}</p>}
  </section>;
}
