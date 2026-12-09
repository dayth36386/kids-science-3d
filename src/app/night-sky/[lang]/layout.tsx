import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Thai_Looped, Trirong } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import LangSwitch from "@/night-sky/components/LangSwitch";
import SceneLayer from "@/night-sky/components/SceneLayer";
import ScrollDirector from "@/night-sky/components/ScrollDirector";
import { LESSONS } from "@/night-sky/lib/content";
import { hasLang, LANGS, UI } from "@/night-sky/lib/i18n";
import { AUTHOR, BASE, SITE_URL } from "@/night-sky/lib/site";

// Trirong: a looped serif with fine, old-fashioned strokes, like the names written on an old star chart
const trirong = Trirong({
  variable: "--font-trirong",
  subsets: ["thai", "latin"],
  weight: "600",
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
}: LayoutProps<"/night-sky/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLang(lang)) return {};
  const { title, description } = UI[lang];
  // Link-preview card per language, drawn on the lesson's own view of the hilltop under the night sky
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
  themeColor: "#0a1424",
};

/** Huk the owl under a crescent moon: the lesson's mark. */
function HukMark({ size }: { size: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden
      className="shrink-0"
    >
      <path d="M24.5 3.2a5 5 0 1 0 4.3 7.6 4 4 0 1 1-4.3-7.6z" fill="#ffe08a" />
      <ellipse cx="15" cy="21" rx="8.4" ry="9" fill="#8a6440" />
      <ellipse cx="15" cy="23.2" rx="5.4" ry="6" fill="#ecdcbc" />
      <path d="M8.2 13.6l-1-5 4.6 3.2zM21.8 13.6l1-5-4.6 3.2z" fill="#5b3f27" />
      <circle cx="11.6" cy="16.2" r="3.4" fill="#ecdcbc" />
      <circle cx="18.4" cy="16.2" r="3.4" fill="#ecdcbc" />
      <circle cx="11.6" cy="16.2" r="2.2" fill="#ffc83a" />
      <circle cx="18.4" cy="16.2" r="2.2" fill="#ffc83a" />
      <circle cx="11.8" cy="16.3" r="1.1" fill="#120c08" />
      <circle cx="18.2" cy="16.3" r="1.1" fill="#120c08" />
      <path d="M14 18.4h2l-1 2z" fill="#e2a44a" />
    </svg>
  );
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/night-sky/[lang]">) {
  const { lang } = await params;
  if (!hasLang(lang)) notFound();
  const t = UI[lang];

  return (
    <html lang={lang} className={`${trirong.variable} ${plexLooped.variable}`}>
      <body>
        <a href={`#${LESSONS[0].id}`} className="skip-link">
          {t.skip}
        </a>
        {/* the 3D stage lives in the layout so it stays put while the page scrolls over it */}
        <SceneLayer lang={lang} />
        <ScrollDirector />
        <div className="reading-band" aria-hidden />

        <header data-keepout className="site-header fixed inset-x-0 top-0 z-20">
          <div className="page-grid">
            <div className="tiny:py-2 col-span-full flex items-center justify-between gap-3 py-3.5 sm:gap-6">
              {/* the name stays on one line: it shrinks on a small phone rather than break in the middle of a word */}
              <a
                href="#top"
                className="flex min-w-0 items-center gap-2 font-display text-ink sm:gap-2.5"
              >
                <HukMark size={30} />
                <span className="brand-name">{t.brand}</span>
              </a>
              <div className="flex items-center gap-6">
                <nav aria-label={t.navLabel} className="hidden xl:block">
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
