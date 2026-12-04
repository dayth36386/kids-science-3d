import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Thai_Looped, Mali } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import LangSwitch from "@/sky/components/LangSwitch";
import SceneLayer from "@/sky/components/SceneLayer";
import ScrollDirector from "@/sky/components/ScrollDirector";
import { hasLang, LANGS, UI } from "@/sky/lib/i18n";
import { availableModels } from "@/sky/lib/models";
import { AUTHOR, BASE, SITE_URL } from "@/sky/lib/site";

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

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/sky/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLang(lang)) return {};
  const { title, description } = UI[lang];
  // Link-preview card per language, drawn on the site's own total-eclipse view
  const image = {
    url: `${BASE}/og/${lang}.jpg`,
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
    alternates: {
      canonical: `${BASE}/${lang}`,
      languages: { th: `${BASE}/th`, en: `${BASE}/en` },
    },
    openGraph: {
      type: "website",
      siteName: UI[lang].brand,
      url: `${BASE}/${lang}`,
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
}: LayoutProps<"/sky/[lang]">) {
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

        <header data-keepout className="site-header fixed inset-x-0 top-0 z-20">
          <div className="page-grid">
            <div className="tiny:py-2 col-span-full flex items-center justify-between gap-3 py-3.5 sm:gap-6">
              <a
                href="#top"
                className="flex min-w-0 items-center gap-2 font-display font-semibold text-ink sm:gap-2.5"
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
                <span className="brand-name">{t.brand}</span>
              </a>
              <div className="flex items-center gap-5 lg:gap-6">
                <nav aria-label={t.navLabel} className="hidden md:block">
                  <ul className="flex items-center gap-4 text-[0.9375rem] lg:gap-5">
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
