import LegalPage, { legalMetadata } from "../../_legal/LegalPage";

export const metadata = legalMetadata("terms", "fa");

export default function TermsPage() {
  return <LegalPage kind="terms" lang="fa"/>;
}
