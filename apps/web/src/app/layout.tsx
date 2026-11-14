import type { Metadata } from "next";
import { QueryProvider } from "@/lib/query/query-provider";
import { fraunces, geistMono, googleSansFlex } from "@/styles/fonts";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: { default: "Scend", template: "%s · Scend" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${googleSansFlex.variable} ${geistMono.variable} ${fraunces.variable}`}
    >
      <body>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
