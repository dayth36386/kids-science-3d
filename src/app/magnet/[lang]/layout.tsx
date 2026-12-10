import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Thai_Looped, Pattaya } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import LangSwitch from "@/magnet/components/LangSwitch";
import SceneLayer from "@/magnet/components/SceneLayer";
import ScrollDirector from "@/magnet/components/ScrollDirector";
import { LESSONS } from "@/magnet/lib/content";
import { hasLang, LANGS, UI } from "@/magnet/lib/i18n";
import { AUTHOR, BASE, SITE_URL } from "@/magnet/lib/site";

// Pattaya: round, bouncy brush letters, like the hand-painted signs over the stalls at a temple fair
const pattaya = Pattaya({
  variable: "--font-pattaya",
  subsets: ["thai", "latin"],
  weight: "400",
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
}: LayoutProps<"/magnet/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLang(lang)) return {};
  const { title, description } = UI[lang];
  // Link-preview card per language, drawn on the lesson's own view of the fair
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
  themeColor: "#fdf0ec",
};

/** Mag the horseshoe magnet: the lesson's mark. */
function MagMark({ size }: { size: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden
      className="shrink-0"
    >
      <path d="M5 21V14a11 11 0 0 1 11-11v6a5 5 0 0 0-5 5v7z" fill="#d8333f" />
      <path d="M27 21V14A11 11 0 0 0 16 3v6a5 5 0 0 1 5 5v7z" fill="#2f5fd0" />
      <rect x="5" y="21" width="6" height="5" rx="1" fill="#d9dee6" />
      <rect x="21" y="21" width="6" height="5" rx="1" fill="#d9dee6" />
      <circle cx="13.2" cy="6.4" r="1.5" fill="#ffffff" />
      <circle cx="18.8" cy="6.4" r="1.5" fill="#ffffff" />
      <circle cx="13.4" cy="6.7" r="0.8" fill="#1c1420" />
      <circle cx="19" cy="6.7" r="0.8" fill="#1c1420" />
      <circle cx="8" cy="29.5" r="1" fill="#4a4f58" />
      <circle cx="16" cy="30" r="1" fill="#4a4f58" />
      <circle cx="24" cy="29.5" r="1" fill="#4a4f58" />
    </svg>
  );
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/magnet/[lang]">) {
  const { lang } = await params;
  if (!hasLang(lang)) notFound();
  const t = UI[lang];

  return (
    <html lang={lang} className={`${pattaya.variable} ${plexLooped.variable}`}>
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
                <MagMark size={30} />
                <span className="brand-name">{t.brand}</span>
              </a>
              <div className="flex items-center gap-6">
                <nav aria-label={t.navLabel} className="hidden lg:block">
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
