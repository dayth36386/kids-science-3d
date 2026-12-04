import type { Metadata, Viewport } from "next";
import { Mali, Noto_Sans_Thai_Looped } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import LangSwitch from "@/body/components/LangSwitch";
import SceneLayer from "@/body/components/SceneLayer";
import ScrollDirector from "@/body/components/ScrollDirector";
import { LESSONS } from "@/body/lib/content";
import { hasLang, LANGS, UI } from "@/body/lib/i18n";
import { AUTHOR, BASE, SITE_URL } from "@/body/lib/site";

// Mali: a rounded, hand-drawn hand in Thai and Latin, like the writing in a child's science notebook
const mali = Mali({
  variable: "--font-mali",
  subsets: ["thai", "latin"],
  weight: ["500", "600"],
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
}: LayoutProps<"/body/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLang(lang)) return {};
  const { title, description } = UI[lang];
  // Link-preview card per language, drawn on the lesson's own view of the child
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
  themeColor: "#f3eeff",
};

/** Khao, the bite of rice: the lesson's mark. */
function KhaoMark({ size }: { size: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden
      className="shrink-0"
    >
      <path
        d="M16 4.5c6.2 0 11 4.4 11 10.4 0 4.4-1.6 8.6-5.2 10.6-1.8 1-3.8 1.4-5.8 1.4s-4-.4-5.8-1.4C6.6 23.5 5 19.3 5 14.9 5 8.9 9.8 4.5 16 4.5z"
        fill="#fffaf0"
        stroke="#2a2547"
        strokeWidth="2"
      />
      <ellipse cx="11.6" cy="7.6" rx="1.7" ry="0.9" fill="#ffd23f" />
      <ellipse cx="21" cy="9" rx="1.5" ry="0.85" fill="#5cbf4a" />
      <circle cx="12.4" cy="15.2" r="1.5" fill="#2a2547" />
      <circle cx="19.6" cy="15.2" r="1.5" fill="#2a2547" />
      <path
        d="M13.4 19.2c1.4 1.4 3.8 1.4 5.2 0"
        fill="none"
        stroke="#2a2547"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="9.6" cy="18.4" r="1.6" fill="#ff8fb3" opacity="0.7" />
      <circle cx="22.4" cy="18.4" r="1.6" fill="#ff8fb3" opacity="0.7" />
    </svg>
  );
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/body/[lang]">) {
  const { lang } = await params;
  if (!hasLang(lang)) notFound();
  const t = UI[lang];

  return (
    <html lang={lang} className={`${mali.variable} ${notoLooped.variable}`}>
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
                <KhaoMark size={30} />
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
