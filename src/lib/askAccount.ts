/** Opens the sign-up window on this page (SignupPrompt.tsx) instead of leaving for /account/. */
export const ASK_ACCOUNT = "ask-account";
/** Sent once the visitor has signed in without leaving the page. */
export const ACCOUNT_READY = "account-ready";
/** What the visitor was trying to open: its address and its Persian name. */
export type AccountRequest = { next: string; name?: string };

/** True when the window took the request; false when the page has none (yet), so the link itself should be followed. */
export function askAccount(request: AccountRequest): boolean {
  return !window.dispatchEvent(new CustomEvent<AccountRequest>(ASK_ACCOUNT, { detail: request, cancelable: true }));
}
