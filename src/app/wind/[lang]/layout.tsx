import type { Metadata, Viewport } from "next";
import { Fahkwang, IBM_Plex_Sans_Thai_Looped } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import LangSwitch from "@/wind/components/LangSwitch";
import SceneLayer from "@/wind/components/SceneLayer";
import ScrollDirector from "@/wind/components/ScrollDirector";
import { LESSONS } from "@/wind/lib/content";
import { hasLang, LANGS, UI } from "@/wind/lib/i18n";
import { AUTHOR, BASE, SITE_URL } from "@/wind/lib/site";

// Fahkwang ("wide sky"): broad, open letters with room to breathe, like a breezy day at the beach
const fahkwang = Fahkwang({
  variable: "--font-fahkwang",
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
}: LayoutProps<"/wind/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLang(lang)) return {};
  const { title, description } = UI[lang];
  // Link-preview card per language, drawn on the lesson's own view of the beach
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
  themeColor: "#e9f5f6",
};

/** Kit the kite: the lesson's mark. */
function KitMark({ size }: { size: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden
      className="shrink-0"
    >
      <path
        d="M13.5 26.5c2.5-1 4.5.6 6.5-.4s3-3 5.5-2.6"
        stroke="#2f80e0"
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M17.6 23.2l1.8 1.6-2.2.8z" fill="#ffc832" />
      <path d="M22 22.6l2 1.2-2 1.2z" fill="#ffc832" />
      <path d="M13.5 2.5 23 12l-9.5 13.5L4 12z" fill="#e5322d" />
      <path d="M13.5 2.5 23 12l-9.5 13.5z" fill="#f2553a" />
      <path
        d="M13.5 5.5 20 12l-6.5 9.4L7 12z"
        fill="none"
        stroke="#ffd23f"
        strokeWidth="1.2"
      />
      <circle cx="11.4" cy="11.6" r="1.5" fill="#fff" />
      <circle cx="15.6" cy="11.6" r="1.5" fill="#fff" />
      <circle cx="11.6" cy="11.9" r="0.85" fill="#1c1a24" />
      <circle cx="15.8" cy="11.9" r="0.85" fill="#1c1a24" />
      <path
        d="M12 14.6q1.5 1.3 3 0"
        stroke="#1c1a24"
        strokeWidth="0.9"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/wind/[lang]">) {
  const { lang } = await params;
  if (!hasLang(lang)) notFound();
  const t = UI[lang];

  return (
    <html lang={lang} className={`${fahkwang.variable} ${plexLooped.variable}`}>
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
                <KitMark size={30} />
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
