import LegalPage, { legalMetadata } from "../../_legal/LegalPage";
import { LANG } from "@/i18n/edition";

export const metadata = legalMetadata("privacy", LANG);

export default function PrivacyPage() {
  return <LegalPage kind="privacy" lang={LANG}/>;
}
