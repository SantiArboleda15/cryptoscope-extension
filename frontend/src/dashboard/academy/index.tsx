import { useEffect, useMemo, useState } from "react";
import academyLogo from "../../assets/cryptoscopeacadey-logo.png";
import {
  academyStats,
  modules,
  type AcademyModule,
  type QuizQuestion,
  type Scenario,
  type VideoItem,
} from "./academyData";
import { HeroChart } from "./examples";

function moduleNumber(index: number) {
  return String(index + 1).padStart(2, "0");
}

function AcademyHeader({
  onHome,
  onDashboard,
  showHome,
}: {
  onHome: () => void;
  onDashboard: () => void;
  showHome: boolean;
}) {
  return (
    <header className="csa-header">
      <div className="csa-header__brand">
        <img
          src={academyLogo}
          alt="CryptoScope Academy"
          className="csa-header__logo"
        />
        <div className="csa-header__text">
          <span className="csa-header__name">CryptoScope Academy</span>
          <span className="csa-header__tagline">
            Aprende análisis técnico, interpreta el mercado y gestiona el riesgo
          </span>
        </div>
      </div>
      <div className="csa-header__actions">
        <span className="csa-header__indicator">
          <span className="csa-header__indicator-dot" aria-hidden="true" />
          Centro de aprendizaje
        </span>
        {showHome && (
          <button type="button" className="csa-btn csa-btn--ghost" onClick={onHome}>
            Volver a portada
          </button>
        )}
        <button
          type="button"
          className="csa-btn csa-btn--ghost"
          onClick={onDashboard}
        >
          Volver al dashboard
        </button>
      </div>
    </header>
  );
}

function ModuleCard({
  module,
  index,
  onOpen,
}: {
  module: AcademyModule;
  index: number;
  onOpen: () => void;
}) {
  return (
    <article className="csa-card">
      <div className="csa-card__top">
        <span className="csa-card__icon" aria-hidden="true">
          {module.icon}
        </span>
        <span className="csa-card__number">{moduleNumber(index)}</span>
      </div>
      <h3 className="csa-card__title">{module.title}</h3>
      <p className="csa-card__desc">{module.shortDescription}</p>
      <div className="csa-card__meta">
        <span className="csa-pill">{module.level}</span>
        <span className="csa-pill csa-pill--muted">{module.time}</span>
      </div>
      <button
        type="button"
        className="csa-btn csa-btn--primary csa-card__cta"
        onClick={onOpen}
      >
        Abrir módulo
        <span aria-hidden="true">→</span>
      </button>
    </article>
  );
}

function ScenarioCard({ scenario }: { scenario: Scenario }) {
  return (
    <article className={`csa-scenario csa-scenario--${scenario.tone}`}>
      <span className="csa-scenario__dot" aria-hidden="true" />
      <h5>{scenario.title}</h5>
      <p>{scenario.text}</p>
    </article>
  );
}

function VideoCard({ video }: { video: VideoItem }) {
  return (
    <article className="csa-video">
      <div className="csa-video__play" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M8 5v14l11-7-11-7Z" />
        </svg>
      </div>
      <div className="csa-video__body">
        <span className="csa-video__channel">{video.channel}</span>
        <h5 className="csa-video__title">{video.title}</h5>
        <p className="csa-video__desc">{video.description}</p>
      </div>
      <a
        className="csa-btn csa-btn--ghost csa-btn--sm"
        href={video.url}
        target="_blank"
        rel="noopener noreferrer"
      >
        Ver en YouTube
      </a>
    </article>
  );
}

function Quiz({ questions }: { questions: readonly QuizQuestion[] }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const allAnswered = useMemo(
    () => questions.every((question) => answers[question.id] !== undefined),
    [answers, questions],
  );

  const score = useMemo(
    () =>
      questions.reduce(
        (total, question) =>
          answers[question.id] === question.answer ? total + 1 : total,
        0,
      ),
    [answers, questions],
  );

  const select = (questionId: string, optionIndex: number) => {
    if (submitted) return;
    setAnswers((previous) => ({ ...previous, [questionId]: optionIndex }));
  };

  return (
    <section className="csa-block csa-quiz" aria-labelledby="csa-quiz-title">
      <div className="csa-block__head">
        <h3 id="csa-quiz-title">Comprueba lo aprendido</h3>
        <span className="csa-block__kicker">Cuestionario</span>
      </div>
      <div className="csa-quiz__list">
        {questions.map((question, questionIndex) => {
          const selected = answers[question.id];
          return (
            <div key={question.id} className="csa-quiz__question">
              <p className="csa-quiz__prompt">
                <span>{String(questionIndex + 1).padStart(2, "0")}</span>
                {question.question}
              </p>
              <div className="csa-quiz__options" role="group">
                {question.options.map((option, optionIndex) => {
                  const isSelected = selected === optionIndex;
                  const isCorrect =
                    submitted && question.answer === optionIndex;
                  const isWrong =
                    submitted &&
                    isSelected &&
                    question.answer !== optionIndex;
                  return (
                    <button
                      key={`${question.id}-${optionIndex}`}
                      type="button"
                      className={[
                        "csa-quiz__option",
                        isSelected ? "is-selected" : "",
                        isCorrect ? "is-correct" : "",
                        isWrong ? "is-wrong" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      onClick={() => select(question.id, optionIndex)}
                      disabled={submitted}
                    >
                      <span className="csa-quiz__letter">
                        {String.fromCharCode(65 + optionIndex)}
                      </span>
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <p className="csa-quiz__explain">
                  <strong>Explicación.</strong> {question.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>
      <div className="csa-quiz__actions">
        {!submitted ? (
          <button
            type="button"
            className="csa-btn csa-btn--primary"
            onClick={() => setSubmitted(true)}
            disabled={!allAnswered}
          >
            Comprobar respuestas
          </button>
        ) : (
          <div className="csa-quiz__score">
            <strong>
              {score}/{questions.length}
            </strong>
            respuestas correctas
          </div>
        )}
      </div>
    </section>
  );
}

function ModuleSection({ section }: { section: AcademyModule["sections"][number] }) {
  return (
    <section className="csa-block" id={section.id}>
      <div className="csa-block__head">
        <h3>{section.title}</h3>
      </div>
      {section.intro && <p className="csa-block__intro">{section.intro}</p>}
      <dl className="csa-terms">
        {section.items.map((item) => (
          <div key={item.term} className="csa-term">
            <dt>{item.term}</dt>
            <dd>{item.text}</dd>
          </div>
        ))}
      </dl>
      {section.note && <p className="csa-note">{section.note}</p>}
    </section>
  );
}

function ModuleView({
  module,
  index,
  onOpen,
  onHome,
  prev,
  next,
}: {
  module: AcademyModule;
  index: number;
  onOpen: (id: string) => void;
  onHome: () => void;
  prev: AcademyModule | undefined;
  next: AcademyModule | undefined;
}) {
  return (
    <main className="csa-main">
      <nav className="csa-breadcrumb" aria-label="Ruta de navegación">
        <button type="button" onClick={onHome}>
          CryptoScope Academy
        </button>
        <span aria-hidden="true">/</span>
        <span>Módulo {moduleNumber(index)}</span>
      </nav>

      <section className="csa-module-hero">
        <div className="csa-module-hero__badge">
          <span className="csa-module-hero__icon" aria-hidden="true">
            {module.icon}
          </span>
          <span>Módulo {moduleNumber(index)}</span>
        </div>
        <div className="csa-module-hero__meta">
          <span className="csa-pill">{module.level}</span>
          <span className="csa-pill csa-pill--muted">{module.time}</span>
        </div>
        <h1>{module.title}</h1>
        <p>{module.description}</p>
      </section>

      <section className="csa-block csa-block--objectives" aria-labelledby="csa-objectives">
        <div className="csa-block__head">
          <h3 id="csa-objectives">Objetivos de aprendizaje</h3>
        </div>
        <ul className="csa-objectives">
          {module.objectives.map((objective) => (
            <li key={objective}>
              <span aria-hidden="true">✓</span>
              {objective}
            </li>
          ))}
        </ul>
      </section>

      {module.sections.map((section) => (
        <ModuleSection key={section.id} section={section} />
      ))}

      <section className="csa-block csa-block--example" aria-labelledby="csa-example">
        <div className="csa-block__head">
          <h3 id="csa-example">{module.exampleTitle}</h3>
          <span className="csa-tag csa-tag--red">Ejemplo ilustrativo</span>
        </div>
        {module.example}
        <p className="csa-example__caption">{module.exampleCaption}</p>
      </section>

      <section className="csa-block" aria-labelledby="csa-scenarios">
        <div className="csa-block__head">
          <h3 id="csa-scenarios">Lectura por escenarios</h3>
          <span className="csa-block__kicker">Contexto, no certeza</span>
        </div>
        <div className="csa-scenarios">
          {module.scenarios.map((scenario) => (
            <ScenarioCard key={scenario.title} scenario={scenario} />
          ))}
        </div>
      </section>

      <div className="csa-split">
        <section className="csa-block csa-block--warn" aria-labelledby="csa-errors">
          <div className="csa-block__head">
            <h3 id="csa-errors">Errores comunes</h3>
          </div>
          <ul className="csa-list">
            {module.errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </section>
        <section className="csa-block csa-block--good" aria-labelledby="csa-tips">
          <div className="csa-block__head">
            <h3 id="csa-tips">Buenas prácticas</h3>
          </div>
          <ul className="csa-list">
            {module.tips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </section>
      </div>

      <section className="csa-block csa-block--summary" aria-labelledby="csa-summary">
        <div className="csa-block__head">
          <h3 id="csa-summary">Resumen del módulo</h3>
        </div>
        <ul className="csa-summary">
          {module.summary.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      <section className="csa-block" aria-labelledby="csa-videos">
        <div className="csa-block__head">
          <h3 id="csa-videos">Recursos audiovisuales</h3>
          <span className="csa-block__kicker">Selección externa en español</span>
        </div>
        <div className="csa-videos">
          {module.videos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      </section>

      <Quiz key={module.id} questions={module.quiz} />

      <nav className="csa-pager" aria-label="Navegación entre módulos">
        <div>
          {prev && (
            <button
              type="button"
              className="csa-pager__link csa-pager__link--prev"
              onClick={() => onOpen(prev.id)}
            >
              <span aria-hidden="true">←</span>
              <span>
                <small>Módulo anterior</small>
                <strong>{prev.title}</strong>
              </span>
            </button>
          )}
        </div>
        <div>
          {next ? (
            <button
              type="button"
              className="csa-pager__link csa-pager__link--next"
              onClick={() => onOpen(next.id)}
            >
              <span>
                <small>Siguiente módulo</small>
                <strong>{next.title}</strong>
              </span>
              <span aria-hidden="true">→</span>
            </button>
          ) : (
            <button
              type="button"
              className="csa-pager__link csa-pager__link--next"
              onClick={onHome}
            >
              <span>
                <small>Fin del programa</small>
                <strong>Volver a la portada</strong>
              </span>
              <span aria-hidden="true">→</span>
            </button>
          )}
        </div>
      </nav>
    </main>
  );
}

const moduleIds = new Set(modules.map((module) => module.id));

function readHash() {
  return window.location.hash.replace("#", "");
}

export function AcademyView() {
  const [hash, setHash] = useState(readHash);

  useEffect(() => {
    const onHashChange = () => setHash(readHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const activeIndex = modules.findIndex((module) => module.id === hash);
  const activeModule = activeIndex >= 0 ? modules[activeIndex] : undefined;

  useEffect(() => {
    if (hash && moduleIds.has(hash)) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [hash]);

  const goToModule = (id: string) => {
    window.location.hash = id;
    setHash(id);
  };

  const goToHome = () => {
    window.history.replaceState(null, "", window.location.pathname);
    setHash("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goToDashboard = () => {
    window.location.href = "dashboard.html";
  };

  return (
    <div className="csa-view">
      <AcademyHeader
        onHome={goToHome}
        onDashboard={goToDashboard}
        showHome={Boolean(activeModule)}
      />

      {activeModule && activeIndex >= 0 ? (
        <ModuleView
          module={activeModule}
          index={activeIndex}
          onOpen={goToModule}
          onHome={goToHome}
          prev={activeIndex > 0 ? modules[activeIndex - 1] : undefined}
          next={
            activeIndex < modules.length - 1
              ? modules[activeIndex + 1]
              : undefined
          }
        />
      ) : (
        <main className="csa-main csa-main--home">
          <section className="csa-hero">
            <div className="csa-hero__content">
              <span className="csa-eyebrow">Centro de aprendizaje</span>
              <h1>
                Domina el <span>análisis técnico</span>
              </h1>
              <p>
                Formación práctica y profesional para leer gráficos, interpretar
                indicadores y gestionar el riesgo con criterio. Siete módulos
                progresivos, ejemplos visuales y cuestionarios de repaso.
              </p>
              <div className="csa-hero__actions">
                <button
                  type="button"
                  className="csa-btn csa-btn--primary"
                  onClick={() => {
                    const first = modules[0];
                    if (first) goToModule(first.id);
                  }}
                >
                  Comenzar por el módulo 01
                </button>
                <button
                  type="button"
                  className="csa-btn csa-btn--ghost"
                  onClick={goToDashboard}
                >
                  Volver al dashboard
                </button>
              </div>
              <dl className="csa-stats">
                <div>
                  <dt>{academyStats.moduleCount}</dt>
                  <dd>módulos</dd>
                </div>
                <div>
                  <dt>{academyStats.totalMinutes}</dt>
                  <dd>minutos aprox.</dd>
                </div>
                <div>
                  <dt>{academyStats.videoCount}</dt>
                  <dd>videos</dd>
                </div>
                <div>
                  <dt>{academyStats.quizCount}</dt>
                  <dd>preguntas</dd>
                </div>
              </dl>
            </div>
            <div className="csa-hero__visual" aria-hidden="true">
              <HeroChart />
            </div>
          </section>

          <section className="csa-program" aria-labelledby="csa-program-title">
            <div className="csa-program__head">
              <div>
                <span className="csa-eyebrow">Programa formativo</span>
                <h2 id="csa-program-title">Siete módulos, una ruta clara</h2>
              </div>
              <p>
                De la lectura de velas a la gestión del riesgo. Puedes recorrer
                los módulos en orden o entrar directamente al tema que necesitas.
              </p>
            </div>
            <div className="csa-grid">
              {modules.map((module, index) => (
                <ModuleCard
                  key={module.id}
                  module={module}
                  index={index}
                  onOpen={() => goToModule(module.id)}
                />
              ))}
            </div>
          </section>

          <footer className="csa-footer">
            <p>
              CryptoScope Academy es material educativo. No constituye asesoría
              financiera ni recomendación de inversión.
            </p>
            <button
              type="button"
              className="csa-btn csa-btn--ghost csa-btn--sm"
              onClick={goToDashboard}
            >
              Volver al dashboard
            </button>
          </footer>
        </main>
      )}
    </div>
  );
}
