import RootShell, { rootMetadata, rootViewport } from "../RootShell";

export const metadata = rootMetadata("fa");
export const viewport = rootViewport;

export default function PersianLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <RootShell lang="fa">{children}</RootShell>;
}
