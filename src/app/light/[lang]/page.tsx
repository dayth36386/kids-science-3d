import { notFound } from "next/navigation";
import Playground from "@/light/components/Playground";
import Quiz from "@/light/components/Quiz";
import StepPanel from "@/light/components/StepPanel";
import { FINALE, LESSONS, PLAY, QUIZ_TITLE } from "@/light/lib/content";
import { hasLang, UI, type Lang } from "@/light/lib/i18n";
import { AUTHOR } from "@/light/lib/site";

function StepSection({ index, lang }: { index: number; lang: Lang }) {
  const lesson = LESSONS[index];
  const n = lesson.steps?.length ?? 0;
  return (
    <section
      id={lesson.id}
      data-section={index}
      data-tone={lesson.id}
      aria-label={lesson.title[lang]}
      className="relative"
      style={{ height: `${n * 75 + 100}svh` }}
    >
      <div className="side:items-center-safe side:py-20 short:pt-20 short:pb-4 tiny:pt-14 tiny:pb-2 sticky top-0 flex h-svh items-end-safe pt-20 pb-[5vh]">
        <div className="page-grid">
          <StepPanel index={index} lang={lang} />
        </div>
      </div>
    </section>
  );
}

export default async function Home({ params }: PageProps<"/light/[lang]">) {
  const { lang } = await params;
  if (!hasLang(lang)) notFound();
  const t = UI[lang];

  return (
    <main id="top" className="relative z-10">
      <section
        data-key="hero"
        className="side:items-center side:pb-0 tiny:pt-14 tiny:pb-4 flex min-h-svh items-end pt-20 pb-[6vh]"
      >
        <div className="page-grid">
          <div
            data-keepout
            className="reading side:col-span-7 side-lg:col-span-6 col-span-full"
          >
            <h1 className="display-1">
              {t.heroLines.map((line) => (
                <span key={line.join()} className="block">
                  {line.join(" ")}
                </span>
              ))}
            </h1>
            <p className="lede mt-5 max-w-[34rem]">{t.heroBody}</p>
            <div className="mt-8">
              <a className="btn btn-main" href={`#${LESSONS[0].id}`}>
                {t.start}
              </a>
            </div>
            <p className="mt-4 text-sm text-muted">{t.tapHint}</p>
          </div>
        </div>
      </section>

      {LESSONS.map((lesson, i) => (
        <StepSection key={lesson.id} index={i} lang={lang} />
      ))}

      <section
        id="play"
        data-key="play"
        aria-labelledby="play-title"
        className="side:items-center side:pb-16 flex min-h-svh items-end pt-24 pb-[5vh]"
      >
        <div className="page-grid">
          <div
            data-keepout
            className="reading phone-card side:col-span-6 side-lg:col-span-5 col-span-full"
          >
            <h2 id="play-title" className="display-2">
              {PLAY.title[lang]}
            </h2>
            <p className="lede mt-3">{PLAY.intro[lang]}</p>
            <Playground lang={lang} />
          </div>
        </div>
      </section>

      <section
        id="quiz"
        data-key="quiz"
        aria-labelledby="quiz-title"
        className="flex min-h-svh items-center pt-24 pb-16"
      >
        <div className="page-grid">
          <div
            data-keepout
            className="reading side:col-span-8 side-lg:col-span-7 col-span-full"
          >
            <h2 id="quiz-title" className="display-2">
              {QUIZ_TITLE.title[lang]}
            </h2>
            <p className="lede mt-3">{QUIZ_TITLE.intro[lang]}</p>
            <Quiz lang={lang} />
          </div>
        </div>
      </section>

      <section
        id="finale"
        data-key="finale"
        aria-labelledby="finale-title"
        className="side:items-center side:pb-0 flex min-h-svh items-end pt-24 pb-[10vh]"
      >
        <div className="page-grid">
          <div
            data-keepout
            className="reading side:col-span-6 side-lg:col-span-5 col-span-full"
          >
            <h2 id="finale-title" className="display-1">
              {FINALE.title[lang]}
            </h2>
            <p className="lede mt-4">{FINALE.body[lang]}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a className="btn btn-main" href="#top">
                {t.again}
              </a>
              <a className="btn btn-line" href={`/${lang}`}>
                {t.moreLessons}
              </a>
            </div>
            {/* the maker's name hides behind a tiny firefly whose lantern lights up when you point at it */}
            <p className="credit mt-12">
              <a
                className="credit-link"
                href={AUTHOR.url}
                target="_blank"
                rel="noreferrer"
              >
                <svg
                  viewBox="0 0 32 32"
                  width="22"
                  height="22"
                  aria-hidden
                  className="credit-mark"
                >
                  <circle
                    className="credit-glow"
                    cx="20.5"
                    cy="20.5"
                    r="10"
                    fill="#eaff6a"
                  />
                  <g className="credit-fly">
                    <ellipse
                      cx="20.5"
                      cy="20.5"
                      rx="5.6"
                      ry="5.1"
                      fill="#eaff6a"
                    />
                    <ellipse cx="14.5" cy="15" rx="5" ry="4.6" fill="#ef6a3a" />
                    <circle
                      cx="10.6"
                      cy="11.2"
                      r="4.5"
                      fill="#3b3f78"
                      stroke="#fbf3df"
                      strokeWidth="1.2"
                    />
                    <ellipse
                      cx="17"
                      cy="9.6"
                      rx="4.4"
                      ry="2.3"
                      fill="#e6f0ff"
                      opacity="0.75"
                      transform="rotate(-35 17 9.6)"
                    />
                  </g>
                </svg>
                <span className="credit-text">
                  {t.madeBy} <span className="credit-name">{AUTHOR.name}</span>
                </span>
              </a>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
