import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "د. محمد شاكر | دعم نفسي سري",
  description: "دعم نفسي سري 100% بدون تسجيل — اتكلم براحتك، محدش هيعرفك",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="font-cairo antialiased">{children}</body>
    </html>
  );
}
