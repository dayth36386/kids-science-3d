import { notFound } from "next/navigation";
import StepPhoto from "@/components/StepPhoto";
import Playground from "@/sky/components/Playground";
import Quiz from "@/sky/components/Quiz";
import StepPanel from "@/sky/components/StepPanel";
import {
  COMPARE,
  COMPARE_TITLE,
  FINALE,
  LESSONS,
  PLAY,
  QUIZ_TITLE,
  SAFETY,
} from "@/sky/lib/content";
import { hasLang, UI, type Lang } from "@/sky/lib/i18n";
import { FINALE_PHOTO } from "@/sky/lib/photos";
import { AUTHOR } from "@/sky/lib/site";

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

/** Side view of a pinhole viewer: the bitten Sun shines through a hole and lands upside down on paper. */
function Pinhole({ lang }: { lang: Lang }) {
  return (
    <figure className="pinhole mt-6">
      <svg
        viewBox="0 0 340 200"
        className="w-full max-w-[26rem]"
        role="img"
        aria-label={SAFETY.caption[lang]}
      >
        <defs>
          <mask id="bite-sky">
            <rect width="340" height="200" fill="white" />
            <circle cx="304" cy="40" r="19" fill="black" />
          </mask>
          <mask id="bite-paper">
            <rect width="340" height="200" fill="white" />
            <circle cx="46" cy="160" r="17" fill="black" />
          </mask>
        </defs>
        {/* rays cross at the hole */}
        <g
          stroke="#ffc23d"
          strokeWidth="1.5"
          strokeDasharray="5 5"
          opacity="0.7"
        >
          <line x1="290" y1="30" x2="58" y2="174" />
          <line x1="290" y1="70" x2="58" y2="126" />
        </g>
        <circle cx="290" cy="50" r="21" fill="#ffc23d" mask="url(#bite-sky)" />
        {/* card with the pinhole */}
        <rect x="176" y="40" width="9" height="56" rx="3" fill="#dfe3ff" />
        <rect x="176" y="104" width="9" height="56" rx="3" fill="#dfe3ff" />
        {/* paper screen, facing us */}
        <rect x="10" y="108" width="96" height="84" rx="8" fill="#f6f2ff" />
        <circle
          cx="58"
          cy="150"
          r="19"
          fill="#ff9d2e"
          mask="url(#bite-paper)"
        />
        <text x="181" y="26" textAnchor="middle" className="svg-note">
          {SAFETY.card[lang]}
        </text>
        <text x="58" y="98" textAnchor="middle" className="svg-note">
          {SAFETY.paper[lang]}
        </text>
      </svg>
      <figcaption className="mt-2 text-sm text-muted">
        {SAFETY.caption[lang]}
      </figcaption>
    </figure>
  );
}

export default async function Home({ params }: PageProps<"/sky/[lang]">) {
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
              <a className="btn btn-sun" href="#friends">
                {t.start}
              </a>
            </div>
          </div>
        </div>
      </section>

      {[0, 1, 2, 3].map((i) => (
        <StepSection key={i} index={i} lang={lang} />
      ))}

      <section
        id="safety"
        data-key="safety"
        aria-labelledby="safety-title"
        className="side:items-center side:pb-16 flex min-h-svh items-end pt-24 pb-[6vh]"
      >
        <div className="page-grid">
          <div
            data-keepout
            className="reading side:col-span-6 side-lg:col-span-5 col-span-full"
          >
            <h2 id="safety-title" className="display-2 text-sun">
              {SAFETY.title[lang]}
            </h2>
            <p className="lede mt-3">{SAFETY.intro[lang]}</p>
            <ul className="tips mt-4">
              {SAFETY.tips.map((tip) => (
                <li key={tip.en}>{tip[lang]}</li>
              ))}
            </ul>
            <Pinhole lang={lang} />
          </div>
        </div>
      </section>

      {[4, 5, 6].map((i) => (
        <StepSection key={i} index={i} lang={lang} />
      ))}

      <section
        id="compare"
        data-key="compare"
        aria-labelledby="compare-title"
        className="side:items-center side:pb-16 flex min-h-svh items-end pt-24 pb-[6vh]"
      >
        <div className="page-grid">
          <div
            data-keepout
            className="reading side:col-span-7 side-lg:col-span-6 col-span-full"
          >
            <h2 id="compare-title" className="display-2">
              {COMPARE_TITLE[lang]}
            </h2>
            {/* the roles keep it a table for screen readers when a narrow screen lays it out as a grid */}
            <table role="table" className="compare mt-6">
              <caption className="sr-only">{t.compare.caption}</caption>
              <thead role="rowgroup">
                <tr role="row">
                  <th role="columnheader" scope="col">
                    <span className="sr-only">{t.compare.topic}</span>
                  </th>
                  <th role="columnheader" scope="col" className="text-sun">
                    {t.compare.solar}
                  </th>
                  <th role="columnheader" scope="col" className="text-copper">
                    {t.compare.lunar}
                  </th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                {COMPARE.map((row) => (
                  <tr role="row" key={row.q.en}>
                    <th role="rowheader" scope="row">
                      {row.q[lang]}
                    </th>
                    <td role="cell">{row.solar[lang]}</td>
                    <td role="cell">{row.lunar[lang]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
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
            className="reading side:col-span-6 side-lg:col-span-5 col-span-full"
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
              {QUIZ_TITLE[lang]}
            </h2>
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
            <div className="mt-4 flex items-start gap-4">
              <p className="lede min-w-0 flex-1">{FINALE.body[lang]}</p>
              <StepPhoto photo={FINALE_PHOTO} lang={lang} />
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                className="btn btn-sun"
                href={`https://www.narit.or.th/${lang}`}
                target="_blank"
                rel="noreferrer"
              >
                {t.finaleLink}
              </a>
              <a className="btn btn-line" href="#top">
                {t.again}
              </a>
              <a className="btn btn-line" href={`/${lang}`}>
                {t.moreLessons}
              </a>
            </div>
            {/* the maker's name hides behind a tiny eclipse until you hover it */}
            <p className="credit mt-12">
              <a
                className="credit-link"
                href={AUTHOR.url}
                target="_blank"
                rel="noreferrer"
              >
                <svg
                  viewBox="0 0 32 32"
                  width="20"
                  height="20"
                  aria-hidden
                  className="credit-mark"
                >
                  <circle cx="16" cy="16" r="12" fill="#ffc23d" />
                  <circle
                    className="credit-moon"
                    cx="21"
                    cy="12.5"
                    r="10.5"
                    fill="#0e0b2b"
                  />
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
