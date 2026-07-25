import type { Metadata } from "next";
import "./globals.css";
import { Geist, Dancing_Script } from "next/font/google";
import { cn } from "@/lib/utils";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });
const dancingScript = Dancing_Script({ subsets: ['latin'], variable: '--font-signature', weight: ['600', '700'] });

export const metadata: Metadata = {
  title: "Tindahan — Store Inventory Management",
  description:
    "Full-stack store inventory management system with product tracking, POS, and sales reporting.",
  icons: {
    icon: "/logo-tindahan.png",
    shortcut: "/logo-tindahan.png",
    apple: "/logo-tindahan.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable, dancingScript.variable)} suppressHydrationWarning>
      <body suppressHydrationWarning>
        <TooltipProvider>{children}</TooltipProvider>
        <Toaster />
      </body>
    </html>
  );
}
