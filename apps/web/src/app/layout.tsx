import type { Metadata } from "next";
import { geistMono, googleSansFlex } from "@/styles/ui-fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Scend",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${googleSansFlex.variable} ${geistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
