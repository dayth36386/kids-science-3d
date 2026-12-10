import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Thai_Looped, Niramit } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import LangSwitch from "@/cell/components/LangSwitch";
import SceneLayer from "@/cell/components/SceneLayer";
import ScrollDirector from "@/cell/components/ScrollDirector";
import { LESSONS } from "@/cell/lib/content";
import { hasLang, LANGS, UI } from "@/cell/lib/i18n";
import { AUTHOR, BASE, SITE_URL } from "@/cell/lib/site";

// Niramit: clean letters with a light hand-drawn touch, like the neat labels on a lab drawing
const niramit = Niramit({
  variable: "--font-niramit",
  subsets: ["thai", "latin"],
  weight: "700",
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
}: LayoutProps<"/cell/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLang(lang)) return {};
  const { title, description } = UI[lang];
  // Link-preview card per language, drawn on the lesson's own view of the lab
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
  themeColor: "#e9f5f0",
};

/** Meeba the little amoeba: the lesson's mark. */
function MeebaMark({ size }: { size: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden
      className="shrink-0"
    >
      <path
        d="M16 3c7 0 13 4.6 13 11.6 0 4-2 6.1-1.4 9.2.5 2.6-2.4 4.8-5.6 4.1-2.6-.6-4.2.9-7.2.9C8.6 28.8 3 24.6 3 17.4 3 9.2 8.6 3 16 3z"
        fill="#7fdcc4"
      />
      <circle cx="21.5" cy="21.6" r="2.6" fill="#3d8f86" opacity="0.6" />
      <circle cx="12.2" cy="13.6" r="2.6" fill="#ffffff" />
      <circle cx="19.6" cy="13.6" r="2.6" fill="#ffffff" />
      <circle cx="12.5" cy="14" r="1.4" fill="#14353a" />
      <circle cx="19.9" cy="14" r="1.4" fill="#14353a" />
      <path
        d="M13.4 18.6q2.5 2 5 0"
        stroke="#14353a"
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/cell/[lang]">) {
  const { lang } = await params;
  if (!hasLang(lang)) notFound();
  const t = UI[lang];

  return (
    <html lang={lang} className={`${niramit.variable} ${plexLooped.variable}`}>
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
                <MeebaMark size={30} />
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
