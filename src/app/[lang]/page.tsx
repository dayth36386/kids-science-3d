import { notFound } from "next/navigation";
import { shelves } from "@/lib/catalog";
import { hasLang, SEARCH_UI, UI, type Lang } from "@/lib/home";
import { searchDocs } from "@/lib/search-index";
import { AUTHOR, RELEASES_URL, VERSION } from "@/lib/site";
import Door from "./door";
import Explore from "./explore";
import Showcase from "./showcase";
import SkyButton from "./sky";

export default async function Home({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLang(lang)) notFound();
  const t = UI[lang];
  const s = SEARCH_UI[lang];
  const other: Lang = lang === "th" ? "en" : "th";
  const rows = shelves();
  const shows = rows.flatMap(({ category: c, lessons }) =>
    lessons
      .filter((l) => l.status === "live")
      .map((l) => ({
        id: l.id,
        href: `/${l.id}/${lang}`,
        name: l.name[lang],
        area: { emoji: c.emoji, short: c.short[lang] },
      })),
  );

  return (
    <div className="hub">
      {/* the opening: the moon slides over the sun, then opens onto the page (see globals.css) */}
      <div className="intro" aria-hidden>
        <svg className="intro-eclipse" viewBox="0 0 120 120">
          <circle className="intro-corona" cx="60" cy="60" r="36" />
          <circle className="intro-sun" cx="60" cy="60" r="34" />
          <circle className="intro-moon" cx="60" cy="60" r="35" />
          <circle className="intro-bead" cx="84" cy="36" r="4" />
        </svg>
        <p className="intro-name">{t.brand}</p>
      </div>
      <header className="hub-head">
        <a href={`/${lang}`} className="hub-brand">
          <svg viewBox="0 0 64 64" width="30" height="30" aria-hidden>
            <circle cx="22" cy="24" r="14" fill="#ffc23d" />
            <circle className="hub-moon" cx="27.5" cy="19.5" r="12" />
            <path
              d="M44 26c5.4 7.4 10 12.8 10 18.2a10 10 0 0 1-20 0C34 38.8 38.6 33.4 44 26z"
              fill="#19b3d6"
            />
          </svg>
          {t.brand}
        </a>
        <div className="hub-tools">
          <SkyButton toNight={t.toNight} toDay={t.toDay} />
          <a
            href={`/${other}`}
            hrefLang={other}
            lang={other}
            aria-label={t.otherLangLabel}
            className="hub-chip"
          >
            {t.otherLang}
          </a>
        </div>
      </header>

      <main className="hub-main">
        <Explore
          lang={lang}
          intro={
            <>
              <p className="hub-tally">{s.tally(shows.length, rows.length)}</p>
              <h1 className="hub-title">{t.heading}</h1>
              <p className="hub-lede">{t.lede}</p>
            </>
          }
          aside={<Showcase items={shows} lang={lang} />}
          docs={searchDocs(lang)}
          jumps={rows.map(({ category: c }) => ({
            id: c.id,
            emoji: c.emoji,
            short: c.short[lang],
            color: c.color,
          }))}
        >
          <div className="shelves">
            {rows.map(({ category: c, lessons }, row) => {
              const live = lessons.filter((l) => l.status === "live").length;
              return (
                <section
                  key={c.id}
                  id={`area-${c.id}`}
                  className="shelf"
                  data-lessons={lessons.length}
                  aria-labelledby={`area-${c.id}-name`}
                  style={{ "--cat": c.color } as React.CSSProperties}
                >
                  <header className="shelf-head">
                    <span className="shelf-badge" aria-hidden>
                      {c.emoji}
                    </span>
                    <h2 id={`area-${c.id}-name`} className="shelf-name">
                      {c.name[lang]}
                    </h2>
                    <p className="shelf-count">
                      {s.shelfCount(live, lessons.length - live)}
                    </p>
                    <p className="shelf-about">{c.about[lang]}</p>
                  </header>

                  <ul className="shelf-doors" aria-label={t.lessonsLabel}>
                    {lessons.map((lesson, i) => (
                      <li
                        key={lesson.id}
                        className="hub-door"
                        style={{ "--i": i } as React.CSSProperties}
                      >
                        {lesson.status === "live" ? (
                          <Door
                            id={lesson.id}
                            href={`/${lesson.id}/${lang}`}
                            name={lesson.name[lang]}
                            blurb={lesson.blurb[lang]}
                            priority={row === 0}
                          />
                        ) : (
                          // a door still being drawn: the plan of it, not yet a way in
                          <div className="door door-soon">
                            <span className="door-arch door-plan">
                              <span className="door-plan-emoji" aria-hidden>
                                {lesson.emoji}
                              </span>
                              <span className="door-plan-tag">{t.soon}</span>
                            </span>
                            <span className="door-name">
                              {lesson.name[lang]}
                            </span>
                            <span className="door-blurb">
                              {lesson.blurb[lang]}
                            </span>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </Explore>
      </main>

      <footer className="hub-foot">
        <p className="hub-foot-about">{s.footAbout}</p>
        <p className="hub-foot-by">
          {t.madeBy}{" "}
          <a href={AUTHOR.url} target="_blank" rel="noreferrer">
            {AUTHOR.name}
          </a>
          <a
            href={RELEASES_URL}
            target="_blank"
            rel="noreferrer"
            className="hub-foot-version"
          >
            {VERSION}
          </a>
        </p>
      </footer>
    </div>
  );
}
