import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Thai_Looped, Mali } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import LangSwitch from "@/components/LangSwitch";
import SceneLayer from "@/components/SceneLayer";
import ScrollDirector from "@/components/ScrollDirector";
import { hasLang, LANGS, UI } from "@/lib/i18n";
import { availableModels } from "@/lib/models";
import { AUTHOR } from "@/lib/site";

// Mali: rounded, hand-drawn letters made for young readers, in Thai and Latin
const mali = Mali({
  variable: "--font-mali",
  subsets: ["thai", "latin"],
  weight: ["500", "600", "700"],
});

// looped Thai letterforms are the ones children learn to read first
const plexLooped = IBM_Plex_Sans_Thai_Looped({
  variable: "--font-plex-looped",
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600"],
});

const SITE_URL = "https://hide-and-seek-in-the-sky.vercel.app";

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLang(lang)) return {};
  const { title, description } = UI[lang];
  // Link-preview card per language, drawn on the site's own total-eclipse view
  const image = {
    url: `/og/${lang}.jpg`,
    width: 1200,
    height: 630,
    alt: title,
  };
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    authors: [AUTHOR],
    creator: AUTHOR.name,
    alternates: { canonical: `/${lang}`, languages: { th: "/th", en: "/en" } },
    openGraph: {
      type: "website",
      siteName: UI[lang].brand,
      url: `/${lang}`,
      title,
      description,
      locale: lang === "th" ? "th_TH" : "en_US",
      alternateLocale: lang === "th" ? "en_US" : "th_TH",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#0e0b2b",
};

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLang(lang)) notFound();
  const t = UI[lang];

  return (
    <html lang={lang} className={`${mali.variable} ${plexLooped.variable}`}>
      <body>
        <a href="#friends" className="skip-link">
          {t.skip}
        </a>
        {/* the 3D stage lives in the layout so it stays put while the page scrolls over it */}
        <SceneLayer lang={lang} mascot={availableModels().mascot} />
        <ScrollDirector />
        <div className="reading-band" aria-hidden />

        <header className="site-header fixed inset-x-0 top-0 z-20">
          <div className="page-grid">
            <div className="col-span-full flex items-center justify-between gap-6 py-3.5">
              <a
                href="#top"
                className="flex items-center gap-2.5 font-display text-xl font-semibold text-ink"
              >
                <svg
                  viewBox="0 0 32 32"
                  width="30"
                  height="30"
                  aria-hidden
                  className="shrink-0"
                >
                  <circle cx="16" cy="16" r="12" fill="#ffc23d" />
                  <circle cx="21" cy="12.5" r="10.5" fill="#0e0b2b" />
                </svg>
                {t.brand}
              </a>
              <div className="flex items-center gap-6">
                <nav aria-label={t.navLabel} className="hidden md:block">
                  <ul className="flex items-center gap-5 text-[0.9375rem]">
                    {t.nav.map((item) => (
                      <li key={item.href}>
                        <a className="nav-link" href={item.href}>
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
                <LangSwitch lang={lang} />
              </div>
            </div>
          </div>
        </header>

        {children}
      </body>
    </html>
  );
}
