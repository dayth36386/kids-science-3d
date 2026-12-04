import type { Metadata, Viewport } from "next";
import { Mitr, Noto_Sans_Thai_Looped } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import LangSwitch from "@/life/components/LangSwitch";
import SceneLayer from "@/life/components/SceneLayer";
import ScrollDirector from "@/life/components/ScrollDirector";
import { LESSONS } from "@/life/lib/content";
import { hasLang, LANGS, UI } from "@/life/lib/i18n";
import { AUTHOR, BASE, SITE_URL } from "@/life/lib/site";

// Mitr: round, sturdy headings in Thai and Latin, like the letters on a seed packet
const mitr = Mitr({
  variable: "--font-mitr",
  subsets: ["thai", "latin"],
  weight: ["400", "500"],
});

// looped Thai letterforms are the ones children learn to read first
const notoLooped = Noto_Sans_Thai_Looped({
  variable: "--font-noto-looped",
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600"],
});

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/life/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLang(lang)) return {};
  const { title, description } = UI[lang];
  // Link-preview card per language, drawn on the garden itself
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
  themeColor: "#eef8e6",
};

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/life/[lang]">) {
  const { lang } = await params;
  if (!hasLang(lang)) notFound();
  const t = UI[lang];

  return (
    <html lang={lang} className={`${mitr.variable} ${notoLooped.variable}`}>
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
              <a
                href="#top"
                className="flex min-w-0 items-center gap-2 font-display text-ink sm:gap-2.5"
              >
                <svg
                  viewBox="0 0 32 32"
                  width="30"
                  height="30"
                  aria-hidden
                  className="shrink-0"
                >
                  <path
                    d="M27.5 12.5A12 12 0 1 0 28 19"
                    fill="none"
                    stroke="#2f7d4f"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />
                  <path d="M28.6 13.4l2.9 6.2h-6.2z" fill="#2f7d4f" />
                  <ellipse
                    cx="16"
                    cy="16.6"
                    rx="5.4"
                    ry="7"
                    fill="#fbeed3"
                    stroke="#e8892a"
                    strokeWidth="2"
                  />
                </svg>
                <span className="brand-name">{t.brand}</span>
              </a>
              <div className="flex items-center gap-5 lg:gap-6">
                <nav aria-label={t.navLabel} className="hidden md:block">
                  <ul className="flex items-center gap-4 text-[0.9375rem] lg:gap-5">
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
