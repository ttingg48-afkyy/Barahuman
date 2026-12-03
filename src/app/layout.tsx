import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "BARA HUMAN — Verification Platform", description: "Human verification for your websites." };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}