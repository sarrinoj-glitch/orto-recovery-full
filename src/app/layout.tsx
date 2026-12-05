import { ScanViewer } from '@/components/site/ScanViewer'
import type { Metadata } from "next";
import "./fonts.css";
import "./globals.css";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { RevealObserver } from "@/components/site/RevealObserver";
import LeadForm from "@/components/LeadForm";
import { CookieBanner, CallTracking } from "@/components/site/Consent";
import { ScrollProgress } from "@/components/ui/motion";
import { MobileDock } from "@/components/site/Extras";



// Данные о клинике для поисковиков (schema.org): название, адрес, телефон, часы, координаты, карточки на картах
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://ortorecovery.ru").replace(/\/$/, "");
const CLINIC_LD = {
  "@context": "https://schema.org",
  "@type": "MedicalClinic",
  name: "Орто-Рекавери",
  legalName: "ООО ЦВМ «ОРТО-РЕКАВЕРИ»",
  description: "Центр восстановительной медицины: ортопед-травматолог, реабилитация, лечебная физкультура, физиотерапия.",
  url: SITE_URL + "/",
  logo: SITE_URL + "/logo-color.png",
  image: SITE_URL + "/og.jpg",
  telephone: "+7 8722 52-23-33",
  email: "orto_recovery1805@mail.ru",
  taxID: "0572029293",
  address: { "@type": "PostalAddress", streetAddress: "проспект Имама Шамиля, 35А, 1 этаж", addressLocality: "Махачкала", addressRegion: "Республика Дагестан", postalCode: "367015", addressCountry: "RU" },
  geo: { "@type": "GeoCoordinates", latitude: 42.965856, longitude: 47.498081 },
  openingHoursSpecification: [
    { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "18:00" },
    { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "09:00", closes: "16:00" },
  ],
  medicalSpecialty: ["Orthopedic", "PhysicalTherapy"],
  sameAs: [
    "https://yandex.ru/maps/org/orto_rekaveri/20949908898/",
    "https://2gis.ru/makhachkala/firm/70000001060465369",
    "https://prodoctorov.ru/mahachkala/lpu/90155-orto-rekaveri/",
  ],
};

export const metadata: Metadata = {
  title: { default: "Орто-Рекавери — центр восстановительной медицины в Махачкале", template: "%s — Орто-Рекавери, Махачкала" },
  description:
    "Ортопед-травматолог, реабилитация после травм и операций, лечебная физкультура, физиотерапия и PRP. Махачкала, проспект Имама Шамиля, 35А.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://ortorecovery.ru"),
  openGraph: { type: "website", locale: "ru_RU", siteName: "Орто-Рекавери", images: [{ url: "/og.jpg", width: 1200, height: 630 }] },
  referrer: "strict-origin-when-cross-origin",
  formatDetection: { telephone: false },
  // индексация только в сборке для домена клиники; демо на GitHub Pages закрыто
  robots: process.env.NEXT_PUBLIC_INDEX === '1' ? { index: true, follow: true } : { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body className="font-sans antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(CLINIC_LD) }} />
        <ScrollProgress />
        <div className="overflow-x-clip bg-white pb-20 text-graphite md:pb-0">
          <Header />
          {children}
          <Footer />
        </div>
        <LeadForm />
        <CookieBanner />
        <CallTracking />
        <MobileDock />
        <RevealObserver />
        <ScanViewer />
      </body>
    </html>
  );
}
