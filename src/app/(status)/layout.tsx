import type { ReactNode } from "react";
import { fontVariables } from "@/lib/fonts";
import "../globals.css";

export default function StatusLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${fontVariables} antialiased`}>
      <body className="bg-paper text-ink">{children}</body>
    </html>
  );
}
