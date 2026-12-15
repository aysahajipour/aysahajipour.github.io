import LegalPage, { legalMetadata } from "../../_legal/LegalPage";

export const metadata = legalMetadata("privacy", "fa");

export default function PrivacyPage() {
  return <LegalPage kind="privacy" lang="fa"/>;
}
