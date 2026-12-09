import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Thai_Looped, Pridi } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import LangSwitch from "@/plant/components/LangSwitch";
import SceneLayer from "@/plant/components/SceneLayer";
import ScrollDirector from "@/plant/components/ScrollDirector";
import { LESSONS } from "@/plant/lib/content";
import { hasLang, LANGS, UI } from "@/plant/lib/i18n";
import { AUTHOR, BASE, SITE_URL } from "@/plant/lib/site";

// Pridi: a soft slab serif with looped Thai letters, like the printing on a packet of seeds
const pridi = Pridi({
  variable: "--font-pridi",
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
}: LayoutProps<"/plant/[lang]">): Promise<Metadata> {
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
  themeColor: "#eaf4ec",
};

/** Bumble the bumblebee: the lesson's mark. */
function BeeMark({ size }: { size: number }) {
  return (
    <svg
      viewBox="0 0 32 32"
      width={size}
      height={size}
      aria-hidden
      className="shrink-0"
    >
      <defs>
        <clipPath id="bee-mark-body">
          <ellipse cx="18" cy="19.5" rx="10" ry="8.2" />
        </clipPath>
      </defs>
      <ellipse
        cx="13.4"
        cy="9.4"
        rx="3.9"
        ry="5.8"
        fill="#e9f5ff"
        stroke="#173b2a"
        strokeWidth="1.2"
        transform="rotate(-24 13.4 9.4)"
      />
      <ellipse
        cx="19.6"
        cy="9.6"
        rx="3.4"
        ry="5.2"
        fill="#e9f5ff"
        stroke="#173b2a"
        strokeWidth="1.2"
        transform="rotate(18 19.6 9.6)"
      />
      <path d="M27.6 19.1l2.8.6-2.7 1.1z" fill="#2a2117" />
      <ellipse cx="18" cy="19.5" rx="10" ry="8.2" fill="#f6c12f" />
      <g clipPath="url(#bee-mark-body)" fill="#2a2117">
        <rect x="15.4" y="10" width="3.3" height="19" />
        <rect x="21.8" y="10" width="3.3" height="19" />
      </g>
      <circle cx="8.6" cy="19" r="5.8" fill="#2a2117" />
      <circle cx="6.9" cy="17.7" r="1.9" fill="#ffffff" />
      <circle cx="6.6" cy="17.9" r="0.95" fill="#15120d" />
      <circle cx="6.2" cy="21.6" r="1" fill="#ff9bb0" />
      <path
        d="M7.6 13.6C7 11.6 5.6 10.6 4.2 10.4"
        fill="none"
        stroke="#2a2117"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/plant/[lang]">) {
  const { lang } = await params;
  if (!hasLang(lang)) notFound();
  const t = UI[lang];

  return (
    <html lang={lang} className={`${pridi.variable} ${plexLooped.variable}`}>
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
                <BeeMark size={30} />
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
