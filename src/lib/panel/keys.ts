/** sessionStorage keys shared by the panels and the Supabase backend. */
export const RECOVERY_KEY = "aysa-password-recovery";
/** Where to send the visitor after an OAuth round-trip that had to land on /account/. */
export const AFTER_LOGIN_KEY = "aysa-after-login";
/** Links in e-mails and Google always lead back to /account/. This keeps the language the visitor started in, so that the
 *  script in the head (theme.ts) can go on to the same page there. */
export const AUTH_LANG_KEY = "aysa-auth-lang";
