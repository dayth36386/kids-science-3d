import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Thai_Looped, Kodchasan } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import LangSwitch from "@/food-chain/components/LangSwitch";
import SceneLayer from "@/food-chain/components/SceneLayer";
import ScrollDirector from "@/food-chain/components/ScrollDirector";
import { LESSONS } from "@/food-chain/lib/content";
import { hasLang, LANGS, UI } from "@/food-chain/lib/i18n";
import { AUTHOR, BASE, SITE_URL } from "@/food-chain/lib/site";

// Kodchasan: round and friendly, with looped Thai letters, like the hand-lettered signs at a village market
const kodchasan = Kodchasan({
  variable: "--font-kodchasan",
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
}: LayoutProps<"/food-chain/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLang(lang)) return {};
  const { title, description } = UI[lang];
  // Link-preview card per language, drawn on the lesson's own view of the glasshouse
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
  themeColor: "#e7f1ee",
};

/** Zip the dragonfly: the lesson's mark. */
function ZipMark({ size }: { size: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden
      className="shrink-0"
    >
      <g fill="#e6fbfd" stroke="#17322a" strokeWidth="1.1">
        <ellipse
          cx="14.6"
          cy="9.2"
          rx="6"
          ry="2"
          transform="rotate(45 14.6 9.2)"
        />
        <ellipse
          cx="12.6"
          cy="11.8"
          rx="5.2"
          ry="1.8"
          transform="rotate(60 12.6 11.8)"
        />
        <ellipse
          cx="22.8"
          cy="17.4"
          rx="6"
          ry="2"
          transform="rotate(45 22.8 17.4)"
        />
        <ellipse
          cx="20.2"
          cy="19.4"
          rx="5.2"
          ry="1.8"
          transform="rotate(30 20.2 19.4)"
        />
      </g>
      <path
        d="M5.4 26.6L17.6 14.4"
        stroke="#138f99"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M8.6 23.4l1.2 1.2M11.4 20.6l1.2 1.2M14.2 17.8l1.2 1.2"
        stroke="#e6fbfd"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <ellipse
        cx="19.2"
        cy="12.8"
        rx="3.2"
        ry="2.5"
        fill="#36c0c9"
        transform="rotate(-45 19.2 12.8)"
      />
      <circle cx="21.6" cy="8.6" r="2.5" fill="#1b5d8f" />
      <circle cx="23.4" cy="10.4" r="2.5" fill="#1b5d8f" />
      <circle cx="21" cy="8" r="0.8" fill="#ffffff" />
      <circle cx="22.8" cy="9.8" r="0.8" fill="#ffffff" />
    </svg>
  );
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/food-chain/[lang]">) {
  const { lang } = await params;
  if (!hasLang(lang)) notFound();
  const t = UI[lang];

  return (
    <html
      lang={lang}
      className={`${kodchasan.variable} ${plexLooped.variable}`}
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
                <ZipMark size={30} />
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
