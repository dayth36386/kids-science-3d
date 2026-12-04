import Image from "next/image";
import { notFound } from "next/navigation";
import { hasLang, LESSONS, UI, type Lang } from "@/lib/home";
import { AUTHOR, RELEASES_URL, VERSION } from "@/lib/site";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLang(lang)) notFound();
  const t = UI[lang];
  const other: Lang = lang === "th" ? "en" : "th";

  return (
    <div className="hub">
      <header className="hub-head">
        <a href={`/${lang}`} className="hub-brand">
          <svg viewBox="0 0 64 64" width="30" height="30" aria-hidden>
            <circle cx="22" cy="24" r="14" fill="#ffc23d" />
            <circle cx="27.5" cy="19.5" r="12" fill="#13314f" />
            <path
              d="M44 26c5.4 7.4 10 12.8 10 18.2a10 10 0 0 1-20 0C34 38.8 38.6 33.4 44 26z"
              fill="#19b3d6"
            />
          </svg>
          {t.brand}
        </a>
        <a
          href={`/${other}`}
          hrefLang={other}
          lang={other}
          aria-label={t.otherLangLabel}
          className="hub-chip"
        >
          {t.otherLang}
        </a>
      </header>

      <main className="hub-main">
        <h1 className="hub-title">{t.heading}</h1>
        <p className="hub-lede">{t.lede}</p>

        <ul className="hub-lessons" aria-label={t.lessonsLabel}>
          {LESSONS.map((lesson, i) => (
            <li key={lesson.id}>
              <a
                href={`/${lesson.id}/${lang}`}
                className={`lesson lesson-${lesson.id}`}
              >
                <Image
                  className="lesson-poster"
                  src={`/${lesson.id}/og/${lang}.jpg`}
                  alt=""
                  width={1200}
                  height={630}
                  sizes="(min-width: 64rem) 22rem, (min-width: 40rem) 50vw, 100vw"
                  priority={i === 0}
                />
                <span className="lesson-text">
                  <span className="lesson-name">{lesson.name[lang]}</span>
                  <span className="lesson-blurb">{lesson.blurb[lang]}</span>
                  <span className="lesson-go" aria-hidden>
                    {t.start}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </main>

      <footer className="hub-foot">
        {t.madeBy}{" "}
        <a href={AUTHOR.url} target="_blank" rel="noreferrer">
          {AUTHOR.name}
        </a>
        <a
          href={RELEASES_URL}
          target="_blank"
          rel="noreferrer"
          className="ml-4 text-muted tabular-nums no-underline hover:underline"
        >
          {VERSION}
        </a>
      </footer>
    </div>
  );
}
