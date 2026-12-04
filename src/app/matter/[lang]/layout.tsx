import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Thai_Looped, Playpen_Sans_Thai } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import LangSwitch from "@/matter/components/LangSwitch";
import SceneLayer from "@/matter/components/SceneLayer";
import ScrollDirector from "@/matter/components/ScrollDirector";
import { LESSONS } from "@/matter/lib/content";
import { hasLang, LANGS, UI } from "@/matter/lib/i18n";
import { AUTHOR, BASE, SITE_URL } from "@/matter/lib/site";

// Playpen Sans Thai: a hand made for teaching, like notes in a lab notebook or on the classroom board
const playpen = Playpen_Sans_Thai({
  variable: "--font-playpen",
  subsets: ["thai", "latin"],
  weight: ["600", "700"],
  // next/font has no fallback metrics for this face; the rounded system face stands in while it loads
  adjustFontFallback: false,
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
}: LayoutProps<"/matter/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLang(lang)) return {};
  const { title, description } = UI[lang];
  // Link-preview card per language, drawn on the lesson's own view of the kitchen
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
  themeColor: "#fff6d8",
};

/** Pinch, the salt crystal: the lesson's mark. */
function PinchMark({ size }: { size: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden
      className="shrink-0"
    >
      <rect
        x="5"
        y="5.5"
        width="22"
        height="22"
        rx="5.5"
        transform="rotate(-6 16 16.5)"
        fill="#ffffff"
        stroke="#3a2418"
        strokeWidth="2"
      />
      <path
        d="M9.6 10.4l3.2-.4M20.6 8.9l2.4-.3"
        stroke="#9fd6d1"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="12.6" cy="16.4" r="1.5" fill="#3a2418" />
      <circle cx="19.6" cy="15.7" r="1.5" fill="#3a2418" />
      <path
        d="M13.6 20.2c1.4 1.2 3.6 1 4.8-.5"
        fill="none"
        stroke="#3a2418"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="10" cy="19.6" r="1.5" fill="#ff8fa0" opacity="0.65" />
      <circle cx="22.6" cy="18.8" r="1.5" fill="#ff8fa0" opacity="0.65" />
    </svg>
  );
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/matter/[lang]">) {
  const { lang } = await params;
  if (!hasLang(lang)) notFound();
  const t = UI[lang];

  return (
    <html lang={lang} className={`${playpen.variable} ${plexLooped.variable}`}>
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
                <PinchMark size={30} />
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
