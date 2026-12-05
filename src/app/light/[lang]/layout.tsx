import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Thai_Looped, Sriracha } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import LangSwitch from "@/light/components/LangSwitch";
import SceneLayer from "@/light/components/SceneLayer";
import ScrollDirector from "@/light/components/ScrollDirector";
import { LESSONS } from "@/light/lib/content";
import { hasLang, LANGS, UI } from "@/light/lib/i18n";
import { AUTHOR, BASE, SITE_URL } from "@/light/lib/site";

// Sriracha: a felt-tip hand, like a name written on a card for a shadow show in the dark
const sriracha = Sriracha({
  variable: "--font-sriracha",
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
}: LayoutProps<"/light/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLang(lang)) return {};
  const { title, description } = UI[lang];
  // Link-preview card per language, drawn on the lesson's own view of the bedroom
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
  themeColor: "#14163a",
};

/** Flick the firefly, glowing: the lesson's mark. */
function FlickMark({ size }: { size: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden
      className="shrink-0"
    >
      <circle cx="20.5" cy="20.5" r="10.5" fill="#eaff6a" opacity="0.22" />
      <ellipse cx="20.5" cy="20.5" rx="6.2" ry="5.7" fill="#eaff6a" />
      <path
        d="M16.4 16.6c1.5-1 3.4-1.2 5-.5"
        fill="none"
        stroke="#3b3f78"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <ellipse cx="14.2" cy="14.6" rx="5.4" ry="4.9" fill="#ef6a3a" />
      <ellipse
        cx="17.6"
        cy="8.6"
        rx="4.8"
        ry="2.5"
        fill="#e6f0ff"
        opacity="0.8"
        transform="rotate(-35 17.6 8.6)"
      />
      <circle
        cx="10.2"
        cy="11"
        r="5.2"
        fill="#3b3f78"
        stroke="#fbf3df"
        strokeWidth="1.3"
      />
      <circle cx="8.4" cy="10.4" r="1.6" fill="#ffffff" />
      <circle cx="11.9" cy="10.2" r="1.6" fill="#ffffff" />
      <circle cx="8.7" cy="10.6" r="0.8" fill="#15172e" />
      <circle cx="12.2" cy="10.4" r="0.8" fill="#15172e" />
      <path
        d="M8.2 6.6C7.4 4.6 6 3.6 4.6 3.4M11.6 6.2c.4-2.1 1.6-3.4 3-3.9"
        fill="none"
        stroke="#fbf3df"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/light/[lang]">) {
  const { lang } = await params;
  if (!hasLang(lang)) notFound();
  const t = UI[lang];

  return (
    <html lang={lang} className={`${sriracha.variable} ${plexLooped.variable}`}>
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
                <FlickMark size={30} />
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
