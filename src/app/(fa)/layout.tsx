import { LANG } from "@/i18n/edition";
import RootShell, { rootMetadata, rootViewport } from "../RootShell";

export const metadata = rootMetadata(LANG);
export const viewport = rootViewport;

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <RootShell lang={LANG}>{children}</RootShell>;
}
