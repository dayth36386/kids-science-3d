import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Thai_Looped, Kanit } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import LangSwitch from "@/rocks/components/LangSwitch";
import SceneLayer from "@/rocks/components/SceneLayer";
import ScrollDirector from "@/rocks/components/ScrollDirector";
import { LESSONS } from "@/rocks/lib/content";
import { hasLang, LANGS, UI } from "@/rocks/lib/i18n";
import { AUTHOR, BASE, SITE_URL } from "@/rocks/lib/site";

// Kanit: sturdy, squared-off letters with flat cuts, like words carved into stone
const kanit = Kanit({
  variable: "--font-kanit",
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
}: LayoutProps<"/rocks/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLang(lang)) return {};
  const { title, description } = UI[lang];
  // Link-preview card per language, drawn on the lesson's own view of the block of land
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
  themeColor: "#f1ebe3",
};

/** Pip the pebble: the lesson's mark. */
function PipMark({ size }: { size: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden
      className="shrink-0"
    >
      <ellipse
        cx="16"
        cy="27.6"
        rx="11"
        ry="1.8"
        fill="#3a2a22"
        opacity="0.18"
      />
      <path
        d="M4.2 18.6c0-7.2 5.4-12.4 12.2-12.4 6.6 0 11.4 4.8 11.4 11.2 0 5.8-4.8 9.4-11.6 9.4S4.2 24 4.2 18.6z"
        fill="#b9ad9d"
      />
      <path
        d="M4.6 21.2c3 1.6 6.6 2.2 11.4 2.2s8.6-.8 11.6-2.6"
        stroke="#f1ece2"
        strokeWidth="1.3"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M8.4 11.4c1.8-2 4.4-3.2 7.4-3.2"
        stroke="#e3dbcf"
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="12.6" cy="15.4" r="1.9" fill="#fff" />
      <circle cx="19.2" cy="15.4" r="1.9" fill="#fff" />
      <circle cx="12.8" cy="15.8" r="1.1" fill="#1c1a24" />
      <circle cx="19.4" cy="15.8" r="1.1" fill="#1c1a24" />
      <path
        d="M14.2 18.8q1.7 1.4 3.4 0"
        stroke="#1c1a24"
        strokeWidth="1"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/rocks/[lang]">) {
  const { lang } = await params;
  if (!hasLang(lang)) notFound();
  const t = UI[lang];

  return (
    <html lang={lang} className={`${kanit.variable} ${plexLooped.variable}`}>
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
                <PipMark size={30} />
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
