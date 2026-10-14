import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";

const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito", weight: ["400", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "Raghuvar Foundation | Give them a chance",
  description: "Raghuvar Foundation — giving every child the gift of education, food and hope.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={nunito.variable} suppressHydrationWarning>{children}</body>
    </html>
  );
}
