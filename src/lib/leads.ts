/** Sends the public order form straight to the admin panel (supabase/leads.sql). Kept free of the
 *  Supabase SDK, like VisitTracker, so the home page does not download it. */
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") || "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export type LeadInput = { name: string; contact: string; goal: string; projectType: string; pkg: string; message: string; lang: string };

/** True only when the database confirmed that the request is stored. */
export async function submitLead(lead: LeadInput): Promise<boolean> {
  if (!supabaseUrl || !anonKey) return false;
  const abort = new AbortController();
  const timer = window.setTimeout(() => abort.abort(), 12000);
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/rpc/submit_lead`, {
      method: "POST", signal: abort.signal,
      headers: { apikey: anonKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        p_name: lead.name, p_contact: lead.contact, p_goal: lead.goal, p_project_type: lead.projectType,
        p_package: lead.pkg, p_message: lead.message, p_lang: lead.lang,
      }),
    });
    return res.ok && (await res.json()) === true;
  } catch { return false; }
  finally { window.clearTimeout(timer); }
}

/** Hand-off to the order form on the home page: from the price calculator, the business guides and the sample sites
 *  (public/showcase/base.js writes the same key). Kept until the order is sent, so a reload does not lose it. */
const DRAFT_KEY = "aysa-brief-draft";
export type BriefDraft = { pkg: string; notes: string; goal?: string; projectType?: string };
/** Sent on every save, so an order form on the same page can fill itself. */
export const DRAFT_EVENT = "brief-draft";
export function saveBriefDraft(draft: BriefDraft) { try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft)); } catch { /* storage blocked */ } window.dispatchEvent(new CustomEvent(DRAFT_EVENT, { detail: draft })); }
export function readBriefDraft(): BriefDraft | null {
  try { return JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "null") as BriefDraft | null; } catch { return null; }
}
export function clearBriefDraft() { try { sessionStorage.removeItem(DRAFT_KEY); } catch { /* storage blocked */ } }
