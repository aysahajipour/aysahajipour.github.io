import LegalPage, { legalMetadata } from "../../_legal/LegalPage";
import { LANG } from "@/i18n/edition";

export const metadata = legalMetadata("terms", LANG);

export default function TermsPage() {
  return <LegalPage kind="terms" lang={LANG}/>;
}
