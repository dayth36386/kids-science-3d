import { notFound } from "next/navigation";
import Playground from "@/body/components/Playground";
import Quiz from "@/body/components/Quiz";
import StepPanel from "@/body/components/StepPanel";
import { FINALE, FOODS, LESSONS, PLAY, QUIZ_TITLE } from "@/body/lib/content";
import { hasLang, UI, type Lang } from "@/body/lib/i18n";
import { AUTHOR } from "@/body/lib/site";

function StepSection({ index, lang }: { index: number; lang: Lang }) {
  const lesson = LESSONS[index];
  const n = lesson.steps?.length ?? 0;
  return (
    <section
      id={lesson.id}
      data-section={index}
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

/** The five food groups, in the order Thai schools number them. */
function FoodGroups({ lang }: { lang: Lang }) {
  const t = UI[lang];
  return (
    <ol className="food-list mt-5">
      {FOODS.groups.map((g, i) => (
        <li key={g.name.en} className="food-card">
          <span className="food-badge" aria-hidden>
            {g.emoji}
          </span>
          <div className="min-w-0">
            <p className="food-head">
              <span className="food-n">{t.group(i + 1)}</span>
              <span className="food-name">{g.name[lang]}</span>
            </p>
            <p className="food-does">{g.does[lang]}</p>
            <p className="food-from">{g.from[lang]}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default async function Home({ params }: PageProps<"/body/[lang]">) {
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
              <a className="btn btn-sun" href={`#${LESSONS[0].id}`}>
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
        id="foods"
        data-key="foods"
        aria-labelledby="foods-title"
        className="side:items-center side:pb-16 flex min-h-svh items-end pt-24 pb-[6vh]"
      >
        <div className="page-grid">
          <div
            data-keepout
            className="reading phone-card side:col-span-6 side-lg:col-span-5 col-span-full"
          >
            <h2 id="foods-title" className="display-2">
              {FOODS.title[lang]}
            </h2>
            <p className="lede mt-3">{FOODS.intro[lang]}</p>
            <FoodGroups lang={lang} />
            <p className="mt-4 max-w-[34rem] text-sm text-muted">
              {FOODS.water[lang]}
            </p>
          </div>
        </div>
      </section>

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
              <a className="btn btn-sun" href="#top">
                {t.again}
              </a>
              <a className="btn btn-line" href={`/${lang}`}>
                {t.moreLessons}
              </a>
            </div>
            {/* the maker's name hides behind a tiny grain of rice that hops when you point at it */}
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
                  <ellipse
                    className="credit-shadow"
                    cx="16"
                    cy="29"
                    rx="7"
                    ry="1.6"
                    fill="#2a2547"
                    opacity="0.18"
                  />
                  <g className="credit-grain">
                    <ellipse
                      cx="16"
                      cy="17"
                      rx="7.5"
                      ry="10.5"
                      fill="#fffaf0"
                      stroke="#2a2547"
                      strokeWidth="1.8"
                    />
                    <circle cx="13.4" cy="16" r="1.2" fill="#2a2547" />
                    <circle cx="18.6" cy="16" r="1.2" fill="#2a2547" />
                    <path
                      d="M14.2 19.6c1 .9 2.6 .9 3.6 0"
                      fill="none"
                      stroke="#2a2547"
                      strokeWidth="1.3"
                      strokeLinecap="round"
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
