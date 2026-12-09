import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Thai_Looped, Prompt } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import LangSwitch from "@/hazards/components/LangSwitch";
import SceneLayer from "@/hazards/components/SceneLayer";
import ScrollDirector from "@/hazards/components/ScrollDirector";
import { LESSONS } from "@/hazards/lib/content";
import { hasLang, LANGS, UI } from "@/hazards/lib/i18n";
import { AUTHOR, BASE, SITE_URL } from "@/hazards/lib/site";

// Prompt: plain, sturdy letters that read at a glance, like the words on a safety sign
const prompt = Prompt({
  variable: "--font-prompt",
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
}: LayoutProps<"/hazards/[lang]">): Promise<Metadata> {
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
  themeColor: "#eef1f4",
};

/** Tao the turtle: the lesson's mark. */
function TaoMark({ size }: { size: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden
      className="shrink-0"
    >
      <ellipse cx="16" cy="28" rx="11" ry="1.7" fill="#1d2a35" opacity="0.16" />
      <ellipse cx="7" cy="24.6" rx="2.6" ry="1.8" fill="#8cc25c" />
      <ellipse cx="25" cy="24.6" rx="2.6" ry="1.8" fill="#8cc25c" />
      <path
        d="M4.6 20.2C4.6 11.6 9.8 6.4 16 6.4s11.4 5.2 11.4 13.8z"
        fill="#5f9e44"
      />
      <path
        d="M10.4 9.6l2.2 4.6h6.8l2.2-4.6M12.6 14.2l-3 5.8M19.4 14.2l3 5.8"
        stroke="#2d5a25"
        strokeWidth="1.2"
        fill="none"
        strokeLinejoin="round"
      />
      <rect
        x="3.8"
        y="19.4"
        width="24.4"
        height="2.6"
        rx="1.3"
        fill="#e8d39a"
      />
      <circle cx="16" cy="22.6" r="5" fill="#9fcf6c" />
      <circle cx="14" cy="21.8" r="1.5" fill="#fff" />
      <circle cx="18" cy="21.8" r="1.5" fill="#fff" />
      <circle cx="14.1" cy="22.1" r="0.85" fill="#1d2a35" />
      <circle cx="18.1" cy="22.1" r="0.85" fill="#1d2a35" />
      <path
        d="M14.6 24.6q1.4 1.1 2.8 0"
        stroke="#1d2a35"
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
}: LayoutProps<"/hazards/[lang]">) {
  const { lang } = await params;
  if (!hasLang(lang)) notFound();
  const t = UI[lang];

  return (
    <html lang={lang} className={`${prompt.variable} ${plexLooped.variable}`}>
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
                <TaoMark size={30} />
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
