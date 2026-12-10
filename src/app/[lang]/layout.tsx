import type { Metadata, Viewport } from "next";
import { Itim, Noto_Sans_Thai_Looped } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import { hasLang, LANGS, UI } from "@/lib/home";
import { AUTHOR, SITE_URL } from "@/lib/site";

// Itim: soft, hand-lettered headings in Thai and Latin (one weight only, so never fake-bolded)
const itim = Itim({
  variable: "--font-itim",
  subsets: ["thai", "latin"],
  weight: "400",
});

// looped Thai letterforms are the ones children learn to read first
const notoLooped = Noto_Sans_Thai_Looped({
  variable: "--font-noto-looped",
  subsets: ["thai", "latin"],
  weight: ["400", "600"],
});

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLang(lang)) return {};
  const { title, description } = UI[lang];
  const image = {
    url: `/og/${lang}.jpg`,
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
    alternates: { canonical: `/${lang}`, languages: { th: "/th", en: "/en" } },
    openGraph: {
      type: "website",
      siteName: UI[lang].brand,
      url: `/${lang}`,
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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#dbeefe" },
    { media: "(prefers-color-scheme: dark)", color: "#070b22" },
  ],
};

/**
 * Runs before the page paints: picks the sky (the reader's own choice, else the device's setting) so the page never
 * flashes the wrong one, and plays the opening only on the first page of a visit, and never with motion turned off.
 * Without scripts the page stays in day mode with no opening.
 */
const SKY = `(function(){try{var d=document.documentElement,t=localStorage.getItem("sky");if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";d.dataset.theme=t;var seen=sessionStorage.getItem("opened")||matchMedia("(prefers-reduced-motion: reduce)").matches;d.dataset.intro=seen?"skip":"play";sessionStorage.setItem("opened","1")}catch(e){}})()`;

/** The home page: pick a lesson. Each lesson has its own root layout, styles and fonts. */
export default async function HomeLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLang(lang)) notFound();
  return (
    <html
      lang={lang}
      className={`${itim.variable} ${notoLooped.variable}`}
      // the script below sets the sky and the opening on <html> before React starts
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: SKY }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
