import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: "نظام إدارة الأرشيف",
  description: "نظام شامل لإدارة أرشيف المؤسسة",
  icons: {
    icon: "/logo-nadim.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className="antialiased bg-background text-foreground font-sans">
        {children}
        <Toaster position="top-left" dir="rtl" richColors />
      </body>
    </html>
  );
}
