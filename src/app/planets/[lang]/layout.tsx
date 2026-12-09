import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Thai_Looped, K2D } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import LangSwitch from "@/planets/components/LangSwitch";
import SceneLayer from "@/planets/components/SceneLayer";
import ScrollDirector from "@/planets/components/ScrollDirector";
import { LESSONS } from "@/planets/lib/content";
import { hasLang, LANGS, UI } from "@/planets/lib/i18n";
import { AUTHOR, BASE, SITE_URL } from "@/planets/lib/site";

// K2D: round, even, geometric letters, like the lettering on the side of a spacecraft
const k2d = K2D({
  variable: "--font-k2d",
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
}: LayoutProps<"/planets/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLang(lang)) return {};
  const { title, description } = UI[lang];
  // Link-preview card per language, drawn on the lesson's own view of the Solar System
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
  themeColor: "#0b1532",
};

/** Nova the rocket: the lesson's mark. */
function NovaMark({ size }: { size: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden
      className="shrink-0"
    >
      <path d="M13.6 25.2h4.8l-2.4 5z" fill="#ffb347" />
      <path
        d="M10.4 18.6l-3.6 4.2v3.4l4.6-2.4zM21.6 18.6l3.6 4.2v3.4l-4.6-2.4z"
        fill="#e8463a"
      />
      <path
        d="M16 2.6c4 3 6 7.6 6 12.6 0 4-1.2 7.4-2.6 10H12.6C11.2 22.6 10 19.2 10 15.2c0-5 2-9.6 6-12.6z"
        fill="#f4f2ee"
      />
      <path
        d="M16 2.6c2.1 1.6 3.6 3.6 4.6 5.9h-9.2c1-2.3 2.5-4.3 4.6-5.9z"
        fill="#e8463a"
      />
      <circle
        cx="16"
        cy="14.6"
        r="3.5"
        fill="#2b4f8a"
        stroke="#b9c3cf"
        strokeWidth="1.1"
      />
      <circle cx="14.8" cy="14.3" r="0.6" fill="#fff" />
      <circle cx="17.2" cy="14.3" r="0.6" fill="#fff" />
      <path
        d="M15 15.9q1 0.8 2 0"
        stroke="#fff"
        strokeWidth="0.6"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/planets/[lang]">) {
  const { lang } = await params;
  if (!hasLang(lang)) notFound();
  const t = UI[lang];

  return (
    <html lang={lang} className={`${k2d.variable} ${plexLooped.variable}`}>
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
                <NovaMark size={30} />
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
