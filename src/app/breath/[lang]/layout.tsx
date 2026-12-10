import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Thai_Looped, Krub } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import LangSwitch from "@/breath/components/LangSwitch";
import SceneLayer from "@/breath/components/SceneLayer";
import ScrollDirector from "@/breath/components/ScrollDirector";
import { LESSONS } from "@/breath/lib/content";
import { hasLang, LANGS, UI } from "@/breath/lib/i18n";
import { AUTHOR, BASE, SITE_URL } from "@/breath/lib/site";

// Krub: square-shouldered and sporty, like the lettering on a school sports-day banner
const krub = Krub({
  variable: "--font-krub",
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
}: LayoutProps<"/breath/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLang(lang)) return {};
  const { title, description } = UI[lang];
  // Link-preview card per language, drawn on the lesson's own view of the school field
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
  themeColor: "#eef6fb",
};

/** Rosy the red blood cell: the lesson's mark. */
function RosyMark({ size }: { size: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden
      className="shrink-0"
    >
      <circle cx="16" cy="16" r="13.5" fill="#e5303f" />
      <circle cx="16" cy="16" r="8" fill="#c9202f" />
      <ellipse cx="12.4" cy="14.6" rx="2.1" ry="2.6" fill="#ffffff" />
      <ellipse cx="19.6" cy="14.6" rx="2.1" ry="2.6" fill="#ffffff" />
      <circle cx="12.7" cy="15" r="1.25" fill="#2a0c12" />
      <circle cx="19.9" cy="15" r="1.25" fill="#2a0c12" />
      <path
        d="M13.3 19.2c1.5 1.4 3.9 1.4 5.4 0"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle
        cx="25.6"
        cy="7.2"
        r="2.6"
        fill="#8fe0ff"
        stroke="#2fb6ff"
        strokeWidth="0.8"
      />
    </svg>
  );
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/breath/[lang]">) {
  const { lang } = await params;
  if (!hasLang(lang)) notFound();
  const t = UI[lang];

  return (
    <html lang={lang} className={`${krub.variable} ${plexLooped.variable}`}>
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
                <RosyMark size={30} />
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
