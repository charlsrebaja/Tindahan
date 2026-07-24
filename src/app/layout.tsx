import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tindahan — Store Inventory Management",
  description:
    "Full-stack store inventory management system with product tracking, POS, and sales reporting.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
