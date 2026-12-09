import type { Metadata, Viewport } from "next";
import { Chonburi, IBM_Plex_Sans_Thai_Looped } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import LangSwitch from "@/sound/components/LangSwitch";
import SceneLayer from "@/sound/components/SceneLayer";
import ScrollDirector from "@/sound/components/ScrollDirector";
import { LESSONS } from "@/sound/lib/content";
import { hasLang, LANGS, UI } from "@/sound/lib/i18n";
import { AUTHOR, BASE, SITE_URL } from "@/sound/lib/site";

// Chonburi: tall, chunky letters with a beat to them, like the lettering on a concert poster or a temple fair sign
const chonburi = Chonburi({
  variable: "--font-chonburi",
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
}: LayoutProps<"/sound/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLang(lang)) return {};
  const { title, description } = UI[lang];
  // Link-preview card per language, drawn on the lesson's own view of the music room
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
  themeColor: "#f4ede2",
};

/** Chirp the cricket: the lesson's mark. */
function ChirpMark({ size }: { size: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden
      className="shrink-0"
    >
      <path
        d="M11 12.5C8 8 6 5.5 3 4.5M12.6 11.6C11.4 7 10 4 7.6 2.4"
        stroke="#3b2414"
        strokeWidth="1.2"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M19 19.5l6.2-7.4 3.2 12.4"
        stroke="#5b3a1f"
        strokeWidth="2.2"
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M14 21.5l-2.4 5.6M17.5 22l.6 5.4"
        stroke="#5b3a1f"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <ellipse
        cx="18.2"
        cy="18.4"
        rx="8.4"
        ry="4.6"
        fill="#7a4a24"
        transform="rotate(14 18.2 18.4)"
      />
      <ellipse
        cx="19.6"
        cy="16.6"
        rx="7"
        ry="2.6"
        fill="#d9a35a"
        transform="rotate(14 19.6 16.6)"
      />
      <circle cx="11.6" cy="14.6" r="3.6" fill="#5b3a1f" />
      <circle cx="10.6" cy="13.8" r="1.3" fill="#ffffff" />
      <circle cx="10.4" cy="13.9" r="0.6" fill="#1d120a" />
      <path
        d="M25.5 6.5a4 4 0 0 1 0 5.4M27.8 4.4a7 7 0 0 1 0 9.6"
        stroke="#7b4bd1"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/sound/[lang]">) {
  const { lang } = await params;
  if (!hasLang(lang)) notFound();
  const t = UI[lang];

  return (
    <html lang={lang} className={`${chonburi.variable} ${plexLooped.variable}`}>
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
                <ChirpMark size={30} />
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
