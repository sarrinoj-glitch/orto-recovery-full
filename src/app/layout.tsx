import { ScanViewer } from '@/components/site/ScanViewer'
import type { Metadata } from "next";
import { Onest, Caveat } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { RevealObserver } from "@/components/site/RevealObserver";
import LeadForm from "@/components/LeadForm";
import { CookieBanner } from "@/components/site/Consent";
import { ScrollProgress } from "@/components/ui/motion";
import { MobileDock } from "@/components/site/Extras";

const onest = Onest({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin", "cyrillic"],
  weight: ["500", "700"],
  variable: "--font-hand",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Орто-Рекавери — центр восстановительной медицины в Махачкале", template: "%s — Орто-Рекавери, Махачкала" },
  description:
    "Центр восстановительной медицины «Орто-Рекавери» в Махачкале: ортопед-травматолог, реабилитация и лечебная физкультура, физиотерапия, PRP. Махачкала, пр. Имама Шамиля, 35А.",
  // индексация только в сборке для домена клиники; демо на GitHub Pages закрыто
  robots: process.env.NEXT_PUBLIC_INDEX === '1' ? { index: true, follow: true } : { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${onest.variable} ${caveat.variable}`}>
      <body className="font-sans antialiased">
        <ScrollProgress />
        <div className="overflow-x-clip bg-white pb-20 text-graphite md:pb-0">
          <Header />
          {children}
          <Footer />
        </div>
        <LeadForm />
        <CookieBanner />
        <MobileDock />
        <RevealObserver />
        <ScanViewer />
      </body>
    </html>
  );
}
