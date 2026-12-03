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
  themeColor: "#e3f4ff",
};

/** The home page: pick a lesson. Each lesson has its own root layout, styles and fonts. */
export default async function HomeLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLang(lang)) notFound();
  return (
    <html lang={lang} className={`${itim.variable} ${notoLooped.variable}`}>
      <body>{children}</body>
    </html>
  );
}
