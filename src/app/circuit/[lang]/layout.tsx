import type { Metadata, Viewport } from "next";
import { Bai_Jamjuree, IBM_Plex_Sans_Thai_Looped } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import LangSwitch from "@/circuit/components/LangSwitch";
import SceneLayer from "@/circuit/components/SceneLayer";
import ScrollDirector from "@/circuit/components/ScrollDirector";
import { LESSONS } from "@/circuit/lib/content";
import { hasLang, LANGS, UI } from "@/circuit/lib/i18n";
import { AUTHOR, BASE, SITE_URL } from "@/circuit/lib/site";

// Bai Jamjuree: clean, squared-off letters with an engineer's neatness, like the labels on a workshop drawer
const baiJamjuree = Bai_Jamjuree({
  variable: "--font-bai-jamjuree",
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
}: LayoutProps<"/circuit/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLang(lang)) return {};
  const { title, description } = UI[lang];
  // Link-preview card per language, drawn on the lesson's own view of the workshop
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
  themeColor: "#eef2f7",
};

/** Glim the firefly: the lesson's mark. */
function GlimMark({ size }: { size: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden
      className="shrink-0"
    >
      <circle cx="9" cy="22.5" r="8" fill="#ffe36b" opacity="0.45" />
      <path
        d="M21.5 9.5C22.5 6 24.5 4 27.5 3.5M19.8 8.8C19.5 5.5 20.3 3 22.2 1.5"
        stroke="#2a2420"
        strokeWidth="1.2"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse
        cx="16.5"
        cy="11"
        rx="6"
        ry="4.6"
        fill="#e9f0ff"
        opacity="0.8"
        transform="rotate(-35 16.5 11)"
      />
      <ellipse
        cx="13"
        cy="18"
        rx="5"
        ry="9"
        fill="#3a3128"
        transform="rotate(45 13 18)"
      />
      <ellipse
        cx="9"
        cy="22.5"
        rx="3.6"
        ry="4.2"
        fill="#d6ff4a"
        transform="rotate(45 9 22.5)"
      />
      <ellipse
        cx="18.6"
        cy="12.6"
        rx="3.6"
        ry="2.8"
        fill="#f08a3c"
        transform="rotate(45 18.6 12.6)"
      />
      <circle cx="20.8" cy="10.4" r="2.2" fill="#2a2420" />
      <circle cx="21.4" cy="9.8" r="0.7" fill="#ffffff" />
    </svg>
  );
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/circuit/[lang]">) {
  const { lang } = await params;
  if (!hasLang(lang)) notFound();
  const t = UI[lang];

  return (
    <html
      lang={lang}
      className={`${baiJamjuree.variable} ${plexLooped.variable}`}
    >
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
                <GlimMark size={30} />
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
