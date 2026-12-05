import type { Metadata, Viewport } from "next";
import { Chakra_Petch, IBM_Plex_Sans_Thai_Looped } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import LangSwitch from "@/force/components/LangSwitch";
import SceneLayer from "@/force/components/SceneLayer";
import ScrollDirector from "@/force/components/ScrollDirector";
import { LESSONS } from "@/force/lib/content";
import { hasLang, LANGS, UI } from "@/force/lib/i18n";
import { AUTHOR, BASE, SITE_URL } from "@/force/lib/site";

// Chakra Petch: square-cut letters, like the numbers on a sports shirt or a sports-day banner
const chakra = Chakra_Petch({
  variable: "--font-chakra",
  subsets: ["thai", "latin"],
  weight: ["600", "700"],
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
}: LayoutProps<"/force/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLang(lang)) return {};
  const { title, description } = UI[lang];
  // Link-preview card per language, drawn on the lesson's own view of the playground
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
  themeColor: "#eaf5fc",
};

/** Rolly, the orange ball with a white band: the lesson's mark. */
function RollyMark({ size }: { size: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden
      className="shrink-0"
    >
      <circle cx="16" cy="16.5" r="12.5" fill="#f07a1a" />
      <path d="M3.9 14.1h24.2v4.8H3.9z" fill="#ffffff" />
      <circle
        cx="16"
        cy="16.5"
        r="12.5"
        fill="none"
        stroke="#1d2a44"
        strokeWidth="2"
      />
      <circle cx="12.2" cy="15.2" r="1.6" fill="#1d2a44" />
      <circle cx="19.8" cy="15.2" r="1.6" fill="#1d2a44" />
      <path
        d="M13.3 20.6c1.5 1.3 3.9 1.3 5.4 0"
        fill="none"
        stroke="#1d2a44"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle cx="9.4" cy="19.4" r="1.5" fill="#ff8fa0" opacity="0.7" />
      <circle cx="22.6" cy="19.4" r="1.5" fill="#ff8fa0" opacity="0.7" />
    </svg>
  );
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/force/[lang]">) {
  const { lang } = await params;
  if (!hasLang(lang)) notFound();
  const t = UI[lang];

  return (
    <html lang={lang} className={`${chakra.variable} ${plexLooped.variable}`}>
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
                className="flex min-w-0 items-center gap-2 font-display font-semibold text-ink sm:gap-2.5"
              >
                <RollyMark size={30} />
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
