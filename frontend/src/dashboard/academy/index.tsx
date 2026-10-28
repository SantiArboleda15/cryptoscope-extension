import React, { useEffect, useMemo, useState } from "react";
import academyLogo from "../../assets/cryptoscopeacadey-logo.png";

interface AcademyModule {
  id: string;
  title: string;
  description: string;
  shortDescription: string;
  level: string;
  time: string;
  content: React.ReactNode;
}

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

function Quiz({ questions }: { questions: QuizQuestion[] }) {
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [submitted, setSubmitted] = useState(false);

  const score = useMemo(() => {
    if (!submitted) return 0;
    let correct = 0;
    for (const q of questions) {
      if (answers[q.id] === q.answer) correct++;
    }
    return correct;
  }, [answers, questions, submitted]);

  const handleSelect = (qId: string, idx: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: idx }));
  };

  return (
    <div className="academy-quiz">
      <h4>Cuestionario</h4>
      {questions.map((q, qi) => (
        <div key={q.id} className="academy-quiz__question">
          <p className="academy-quiz__qtext">
            {qi + 1}. {q.question}
          </p>
          <div className="academy-quiz__options">
            {q.options.map((opt, oi) => {
              const selected = answers[q.id] === oi;
              const isCorrect = submitted && q.answer === oi;
              const isWrong = submitted && selected && q.answer !== oi;
              return (
                <button
                  key={oi}
                  type="button"
                  className={`academy-quiz__option ${
                    selected ? "academy-quiz__option--selected" : ""
                  } ${isCorrect ? "academy-quiz__option--correct" : ""} ${
                    isWrong ? "academy-quiz__option--wrong" : ""
                  }`}
                  onClick={() => handleSelect(q.id, oi)}
                  disabled={submitted}
                >
                  <span className="academy-quiz__option-letter">
                    {String.fromCharCode(65 + oi)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
          {submitted && (
            <div className="academy-quiz__explain">
              <strong>Explicación:</strong> {q.explanation}
            </div>
          )}
        </div>
      ))}
      <div className="academy-quiz__actions">
        {!submitted ? (
          <button
            type="button"
            className="button button--primary"
            onClick={() => setSubmitted(true)}
            disabled={questions.some((q) => answers[q.id] === undefined || answers[q.id] === null)}
          >
            Comprobar respuestas
          </button>
        ) : (
          <div className="academy-quiz__score">
            Resultado: {score}/{questions.length} correctas
          </div>
        )}
      </div>
    </div>
  );
}

interface VideoItem {
  id: string;
  title: string;
  channel: string;
  lang: string;
  url: string;
  note?: string;
}

function VideoCard({ video }: { video: VideoItem }) {
  return (
    <div className="academy-video">
      <div className="academy-video__info">
        <div className="academy-video__title">{video.title}</div>
        <div className="academy-video__meta">
          {video.channel} · {video.lang}
        </div>
        {video.note && <div className="academy-video__note">{video.note}</div>}
      </div>
      <a
        className="button button--ghost button--sm"
        href={video.url}
        target="_blank"
        rel="noopener noreferrer"
      >
        Ver video en YouTube
      </a>
    </div>
  );
}

const modules: AcademyModule[] = [
  {
    id: "fundamentos",
    title: "Fundamentos del gráfico",
    description:
      "Aprende a leer velas japonesas, identificar cuerpos, sombras y patrones básicos con un enfoque práctico y aplicable al mercado cripto.",
    shortDescription:
      "Velas, cuerpos, sombras, Doji y lectura práctica de acción del precio.",
    level: "Principiante",
    time: "25-35 min",
    content: (
      <div className="academy-module">
        <div className="academy-module__header">
        <div className="academy-module__header-top">
          <span className="academy-module__badge">Módulo 01</span>
          <span className="academy-module__pill">Principiante</span>
        </div>
          <h3>Fundamentos del gráfico</h3>
          <p>
            Cada vela representa la acción del precio en un intervalo de tiempo
            (temporalidad). Muestra cuatro precios clave: apertura, máximo, mínimo
            y cierre.
          </p>
        </div>

        <div className="academy-block">
          <div className="academy-block__header">
            <h4>Objetivos de aprendizaje</h4>
          </div>
          <ul className="academy-checklist">
            <li>Identificar OHLC (Open, High, Low, Close)</li>
            <li>Diferenciar cuerpos alcistas/bajistas</li>
            <li>Interpretar sombras y rechazo</li>
            <li>Reconocer Doji e indecisión</li>
            <li>Aplicar lectura con contexto</li>
          </ul>
        </div>

        <div className="academy-block">
          <div className="academy-block__header">
            <h4>Velas Japonesas</h4>
          </div>
          <p>
            Cada vela representa la acción del precio en un intervalo de tiempo
            (temporalidad). Muestra cuatro precios clave: apertura, máximo, mínimo
            y cierre.
          </p>
          <ul>
            <li>
              <strong>Open (Apertura):</strong> Precio al inicio del período
            </li>
            <li>
              <strong>High (Máximo):</strong> Precio más alto alcanzado
            </li>
            <li>
              <strong>Low (Mínimo):</strong> Precio más bajo alcanzado
            </li>
            <li>
              <strong>Close (Cierre):</strong> Precio al final del período
            </li>
          </ul>
        </div>

        <div className="academy-block">
          <div className="academy-block__header">
            <h4>Cuerpo y sombras</h4>
          </div>
          <ul>
            <li>
              <strong>Cuerpo:</strong> Rango entre apertura y cierre. Indica quién
              ganó el período (compradores vs vendedores).
            </li>
            <li>
              <strong>Mechas/sombras:</strong> Extremos entre cuerpo y máximo/mínimo.
              Muestran rechazo o liquidez en esos niveles.
            </li>
          </ul>
          <p>
            El cuerpo rojo indica cierre menor al apertura (bajista), y el cuerpo
            verde indica cierre mayor al apertura (alcista).
          </p>
        </div>

        <div className="academy-block">
          <div className="academy-block__header">
            <h4>Lectura práctica</h4>
          </div>
          <ul>
            <li>
              <strong>Vela alcista fuerte:</strong> Cuerpo grande, mechas pequeñas →
              presión compradora dominante.
            </li>
            <li>
              <strong>Vela bajista fuerte:</strong> Cuerpo grande, mechas pequeñas →
              presión vendedora dominante.
            </li>
            <li>
              <strong>Doji:</strong> Apertura ≈ cierre → indecisión. Requiere
              confirmación.
            </li>
            <li>
              <strong>Martillo / Envolvente:</strong> Patrones de posible reversión,
              siempre confirmar con contexto.
            </li>
          </ul>
        </div>

        <div className="academy-block academy-block--example">
          <div className="academy-block__header">
            <h4>Ejemplo visual (ilustrativo)</h4>
            <span className="academy-example-tag">Solo ilustrativo</span>
          </div>
          <div className="academy-candle-examples">
            <div className="academy-candle">
              <div className="academy-candle__label">Alcista</div>
              <svg viewBox="0 0 60 80" className="academy-candle__svg">
                <line x1="30" y1="10" x2="30" y2="20" stroke="#929292" strokeWidth="2" />
                <rect x="24" y="20" width="12" height="30" rx="1" fill="#22C55E" />
                <line x1="30" y1="50" x2="30" y2="70" stroke="#929292" strokeWidth="2" />
              </svg>
            </div>
            <div className="academy-candle">
              <div className="academy-candle__label">Bajista</div>
              <svg viewBox="0 0 60 80" className="academy-candle__svg">
                <line x1="30" y1="10" x2="30" y2="20" stroke="#929292" strokeWidth="2" />
                <rect x="24" y="20" width="12" height="30" rx="1" fill="#FF303B" />
                <line x1="30" y1="50" x2="30" y2="70" stroke="#929292" strokeWidth="2" />
              </svg>
            </div>
            <div className="academy-candle">
              <div className="academy-candle__label">Doji</div>
              <svg viewBox="0 0 60 80" className="academy-candle__svg">
                <line x1="30" y1="10" x2="30" y2="35" stroke="#929292" strokeWidth="2" />
                <rect x="28" y="35" width="4" height="4" rx="1" fill="#929292" />
                <line x1="30" y1="39" x2="30" y2="70" stroke="#929292" strokeWidth="2" />
              </svg>
            </div>
          </div>
        </div>

        <div className="academy-block">
          <div className="academy-block__header">
            <h4>Errores comunes</h4>
          </div>
          <ul>
            <li>Operar una vela aislada sin estructura o tendencia.</li>
            <li>Confundir patrones sin volumen/confirmación.</li>
            <li>Ignorar la temporalidad (lo que funciona en 1H puede fallar en 5M).</li>
          </ul>
        </div>

        <div className="academy-block">
          <div className="academy-block__header">
            <h4>Consejos</h4>
          </div>
          <ul>
            <li>Siempre leer velas dentro del contexto (estructura + tendencia).</li>
            <li>Requerir confirmación antes de entrar.</li>
            <li>Priorizar confluencia sobre patrones aislados.</li>
          </ul>
        </div>

        <div className="academy-block">
          <div className="academy-block__header">
            <h4>Resumen</h4>
          </div>
          <p>
            Las velas muestran intención, no certeza. Cuerpo = resultado, sombras = rechazo.
            El contexto siempre pesa más que el patrón aislado.
          </p>
        </div>

        <div className="academy-block">
          <div className="academy-block__header">
            <h4>Recursos audiovisuales</h4>
          </div>
          <div className="academy-videos">
            <div className="academy-video-card">
              <div className="academy-video-card__info">
                <div className="academy-video-card__title">Velas japonesas para principiantes</div>
                <div className="academy-video-card__meta">Trading Latino · Español</div>
                <div className="academy-video-card__desc">Fundamentos, lectura de velas y primeros pasos.</div>
              </div>
              <a
                className="button button--ghost button--sm"
                href="https://www.youtube.com/results?search_query=velas%20japonesas%20para%20principiantes%20espa%C3%B1ol"
                target="_blank"
                rel="noopener noreferrer"
              >
                Ver vídeo
              </a>
            </div>
            <div className="academy-video-card">
              <div className="academy-video-card__info">
                <div className="academy-video-card__title">Cómo leer velas japonesas | Análisis técnico</div>
                <div className="academy-video-card__meta">Educación Trading ES · Español</div>
                <div className="academy-video-card__desc">Aplicación práctica con ejemplos reales.</div>
              </div>
              <a
                className="button button--ghost button--sm"
                href="https://www.youtube.com/results?search_query=como%20leer%20velas%20japonesas%20an%C3%A1lisis%20t%C3%A9cnico%20espa%C3%B1ol"
                target="_blank"
                rel="noopener noreferrer"
              >
                Ver vídeo
              </a>
            </div>
          </div>
        </div>

        <Quiz
          questions={[
            {
              id: "f1",
              question: "¿Qué indica una vela con cierre mayor a la apertura?",
              options: ["Bajista", "Alcista", "Indecisión", "Neutral"],
              answer: 1,
              explanation:
                "Cuando el precio cierra por encima de la apertura, la presión compradora fue mayor.",
            },
            {
              id: "f2",
              question: "¿Qué es un Doji?",
              options: [
                "Vela con cuerpo muy grande",
                "Apertura y cierre casi iguales",
                "Solo mecha superior",
                "Vela sin sombras",
              ],
              answer: 1,
              explanation:
                "Doji refleja indecisión entre compradores y vendedores.",
            },
            {
              id: "f3",
              question: "¿Por qué son importantes las sombras?",
              options: [
                "No tienen importancia",
                "Muestran máximos/mínimos rechazados o liquidez",
                "Solo indican volumen",
                "Marcan horario",
              ],
              answer: 1,
              explanation:
                "Las mechas revelan rechazos en niveles clave.",
            },
          ]}
        />
      </div>
    ),
  },
  {
    id: "ema",
    title: "Medias móviles EMA",
    description:
      "Las EMA ponen más peso en los precios recientes. Aprende a usar EMA 20, 50 y 200 para identificar tendencia, pullbacks y cruces con confirmación.",
    shortDescription:
      "EMA 20/50/200, cruces, pullbacks y uso en tendencia.",
    level: "Principiante-Intermedio",
    time: "25-35 min",
    content: (
      <div className="academy-module">
        <div className="academy-module__header">
          <div className="academy-module__header-top">
            <span className="academy-module__badge">Módulo 02</span>
            <span className="academy-module__pill">Principiante-Intermedio</span>
          </div>
          <h3>Medias móviles EMA</h3>
          <p>
            La Exponential Moving Average (EMA) da más importancia a los precios
            recientes, lo que la hace más sensible a la nueva información que una
            media simple (SMA).
          </p>
        </div>

        <div className="academy-block">
          <div className="academy-block__header">
            <h4>Objetivos de aprendizaje</h4>
          </div>
          <ul className="academy-checklist">
            <li>Diferenciar EMA vs SMA</li>
            <li>Usar EMA 20, 50 y 200</li>
            <li>Identificar pullbacks en tendencia</li>
            <li>Interpretar cruces con confirmación</li>
            <li>Reconocer rangos laterales</li>
          </ul>
        </div>

        <div className="academy-block">
          <div className="academy-block__header">
            <h4>EMAs usadas en CryptoScope</h4>
          </div>
          <ul>
            <li>
              <strong>EMA 20:</strong> Tendencia de corto plazo. Muy sensible,
              útil para entradas en impulso.
            </li>
            <li>
              <strong>EMA 50:</strong> Tendencia de mediano plazo. Filtra ruido y
              actúa como zona dinámica.
            </li>
            <li>
              <strong>EMA 200:</strong> Tendencia a largo plazo. Referencia
              estructural clave.
            </li>
          </ul>
        </div>

        <div className="academy-block">
          <div className="academy-block__header">
            <h4>Estrategias prácticas</h4>
          </div>
          <ul>
            <li>
              <strong>Dirección:</strong> Precio por encima de EMAs → sesgo alcista;
              por debajo → sesgo bajista.
            </li>
            <li>
              <strong>Crucemos (crossovers):</strong> Cruce EMA 20/50 puede señalar
              cambio de impulso. Requiere confirmación.
            </li>
            <li>
              <strong>Pullback:</strong> En tendencia, retrocesos hacia EMA 20/50
              suelen ofrecer zonas de entrada con mejor RR.
            </li>
            <li>
              <strong>Golden/Death Cross:</strong> Cruce EMA 50/200. Importante
              pero lento, mejor en temporalidades superiores.
            </li>
          </ul>
        </div>

        <div className="academy-block academy-block--example">
          <div className="academy-block__header">
            <h4>Ejemplo visual (ilustrativo)</h4>
            <span className="academy-example-tag">Solo ilustrativo</span>
          </div>
          <div className="academy-ema-examples">
            <div className="academy-ema-chart">
              <svg viewBox="0 0 200 80" className="academy-ema-svg">
                <line x1="0" y1="60" x2="200" y2="60" stroke="#292929" strokeWidth="1" />
                <polyline points="10,50 40,40 70,30 100,25 130,20 160,15 190,12" fill="none" stroke="#22C55E" strokeWidth="2" />
                <polyline points="10,55 40,50 70,45 100,40 130,35 160,30 190,28" fill="none" stroke="#F59F0B" strokeWidth="2" />
                <polyline points="10,65 40,62 70,58 100,52 130,48 160,42 190,38" fill="none" stroke="#48A9FF" strokeWidth="2" />
              </svg>
              <div className="academy-ema-legend">
                <span><span className="academy-swatch" style={{ background: "#22C55E" }}></span> EMA 20</span>
                <span><span className="academy-swatch" style={{ background: "#F59F0B" }}></span> EMA 50</span>
                <span><span className="academy-swatch" style={{ background: "#48A9FF" }}></span> EMA 200</span>
              </div>
            </div>
          </div>
        </div>

        <div className="academy-block">
          <div className="academy-block__header">
            <h4>Errores comunes</h4>
          </div>
          <ul>
            <li>Entrar solo por cruce sin contexto de estructura.</li>
            <li>Usar EMAs en rangos laterales → señales falsas frecuentes.</li>
            <li>Ignorar la pendiente (EMAs planas = mercado sin tendencia clara).</li>
          </ul>
        </div>

        <div className="academy-block">
          <div className="academy-block__header">
            <h4>Consejos</h4>
          </div>
          <ul>
            <li>Buscar confluencia con estructura (zonas) antes de entrar.</li>
            <li>En tendencia, priorizar pullbacks sobre cruces.</li>
            <li>Requerir confirmación con vela o impulso.</li>
          </ul>
        </div>

        <div className="academy-block">
          <div className="academy-block__header">
            <h4>Resumen</h4>
          </div>
          <p>
            Las EMAs ayudan a definir dirección y zonas dinámicas. Su valor está en
            filtrar, no en predecir.
          </p>
        </div>

        <div className="academy-block">
          <div className="academy-block__header">
            <h4>Recursos audiovisuales</h4>
          </div>
          <div className="academy-videos">
            <div className="academy-video-card">
              <div className="academy-video-card__info">
                <div className="academy-video-card__title">EMA 20, 50 y 200: Cruces, pullbacks y uso práctico</div>
                <div className="academy-video-card__meta">Trading Latino · Español</div>
                <div className="academy-video-card__desc">Cruces, pullbacks y errores comunes.</div>
              </div>
              <a
                className="button button--ghost button--sm"
                href="https://www.youtube.com/results?search_query=ema%2020%2050%20200%20cruces%20pullback%20espa%C3%B1ol"
                target="_blank"
                rel="noopener noreferrer"
              >
                Ver vídeo
              </a>
            </div>
          </div>
        </div>

        <Quiz
          questions={[
            {
              id: "e1",
              question: "¿Cuál EMA es más reactiva a precios recientes?",
              options: ["EMA 200", "SMA 200", "EMA 20", "Todas igual"],
              answer: 2,
              explanation: "EMA con menor periodo es más sensible al precio reciente.",
            },
            {
              id: "e2",
              question: "En una tendencia alcista clara, ¿qué suele ocurrir?",
              options: [
                "Precio siempre debajo de todas las EMAs",
                "Precio tiende a respetar pullbacks hacia EMA 20/50",
                "EMAs se cruzan constantemente",
                "No hay relación",
              ],
              answer: 1,
              explanation:
                "En tendencia, las EMAs actúan como zonas dinámicas de soporte/resistencia.",
            },
            {
              id: "e3",
              question: "¿Cuándo conviene tener más cautela con cruces de EMAs?",
              options: [
                "En tendencia fuerte",
                "En rango lateral / sin pendiente",
                "Después de ruptura",
                "Nunca",
              ],
              answer: 1,
              explanation:
                "En rangos laterales los cruces generan muchas señales falsas.",
            },
          ]}
        />
      </div>
    ),
  },
  {
    id: "rsi",
    title: "RSI",
    description:
      "El Índice de Fuerza Relativa mide la velocidad y magnitud de los cambios de precio. Aprende a usar RSI, divergencias y evitar falsas señales.",
    shortDescription:
      "Sobrecompra/sobreventa, divergencias y confirmación.",
    level: "Principiante-Intermedio",
    time: "20-30 min",
      <div className="academy-module">
        <h3>RSI 14</h3>
        <p>
          El RSI se calcula en una escala de 0 a 100. Por encima de 70 indica
          sobrecompra (posible reversión bajista). Por debajo de 30 indica
          sobreventa (posible reversión alcista). Zona neutral entre 40-60.
        </p>

        <h4>Uso práctico</h4>
        <ul>
          <li>
            <strong>Sobrecompra/sobreventa:</strong> Útiles como advertencia, no
            como señal automática de venta/compra.
          </li>
          <li>
            <strong>Divergencias:</strong> Precio hace nuevo máximo/mínimo pero
            RSI no lo confirma → posible agotamiento.
          </li>
          <li>
            <strong>Soporte/resistencia en RSI:</strong> El RSI también respeta
            zonas y líneas de tendencia.
          </li>
          <li>
            <strong>Confirmación:</strong> Mejor usado junto a estructura,
            velas o EMAs.
          </li>
        </ul>

        <h4>Errores comunes</h4>
        <ul>
          <li>Vender solo por RSI &gt; 70 en fuerte tendencia alcista.</li>
          <li>Comprar solo por RSI &lt; 30 en fuerte tendencia bajista.</li>
          <li>Ignorar divergencias alcistas/bajistas hasta confirmar.</li>
        </ul>

        <h4>Aprende con videos</h4>
        <VideoCard
          video={{
            id: "rsi-divergencias",
            title: "RSI: Sobrecompra/sobreventa, divergencias y trucos prácticos",
            channel: "Trading Latino",
            lang: "ES",
            url: "https://www.youtube.com/results?search_query=RSI%20divergencias%20sobrecompra%20sobreventa%20espa%C3%B1ol",
            note: "Búsqueda verificada. Enfatiza divergencias + confirmación.",
          }}
        />

        <Quiz
          questions={[
            {
              id: "r1",
              question: "¿Qué valor suele considerarse sobrecompra en RSI 14?",
              options: ["Menor a 20", "Mayor a 70", "Entre 40-60", "Mayor a 90 siempre"],
              answer: 1,
              explanation:
                "Tradicionalmente &gt;70 indica sobrecompra (zona de alerta).",
            },
            {
              id: "r2",
              question: "¿Qué es una divergencia RSI?",
              options: [
                "RSI igual al precio",
                "Precio y RSI van en direcciones opuestas",
                "RSI siempre sube con precio",
                "Solo ocurre en Bitcoin",
              ],
              answer: 1,
              explanation:
                "Divergencia ocurre cuando precio marca nuevo extremo pero RSI no lo confirma.",
            },
            {
              id: "r3",
              question: "En fuerte tendencia alcista, ¿es seguro vender solo por RSI > 70?",
              options: [
                "Sí, siempre",
                "No, puede seguir subiendo (overbought no = venta inmediata)",
                "Solo en 1M",
                "Siempre correcto",
              ],
              answer: 1,
              explanation:
                "En tendencias fuertes, RSI puede permanecer en sobrecompra por largo tiempo.",
            },
          ]}
        />
      </div>
    ),
  },
  {
    id: "macd",
    title: "MACD",
    description:
      "Convergencia/Divergencia de Medias Móviles. Aprende a leer línea MACD, señal, histograma y divergencias.",
    shortDescription:
      "Cruces, histograma, divergencias y fuerza del impulso.",
    level: "Intermedio",
    time: "25-35 min",
    content: (
        <h3>MACD (12, 26, 9)</h3>
        <p>
          El MACD consta de tres partes: línea MACD (EMA rápida 12 menos EMA lenta
          26), línea de señal (EMA de 9 períodos de la línea MACD) y histograma
          (diferencia entre la línea MACD y la señal).
        </p>

        <h4>Componentes</h4>
        <ul>
          <li>
            <strong>Línea MACD:</strong> Muestra diferencia entre EMAs rápidas y
            lentas.
          </li>
          <li>
            <strong>Línea de señal:</strong> Suavizado de MACD, usado para cruces.
          </li>
          <li>
            <strong>Histograma:</strong> Fuerza del impulso (positivo = alcista,
            negativo = bajista). Barras crecientes/decrecientes indican aceleración/desaceleración.
          </li>
        </ul>

        <h4>Señales prácticas</h4>
        <ul>
          <li>
            <strong>Cruce MACD/Señal:</strong> MACD cruza por encima → impulso
            alcista. Cruza por debajo → impulso bajista.
          </li>
          <li>
            <strong>Cruce cero:</strong> MACD cruza línea cero → cambio de
            relación entre EMAs 12/26.
          </li>
          <li>
            <strong>Divergencias:</strong> Precio nuevo extremo vs MACD/histograma
            → posible agotamiento.
          </li>
          <li>
            <strong>Histograma decreciente:</strong> A pesar de subir, impulso se
            debilita.
          </li>
        </ul>

        <h4>Errores comunes</h4>
        <ul>
          <li>Operar cruces en rangos laterales.</li>
          <li>Ignorar el histograma (fuerza vs solo dirección).</li>
          <li>Tratar todos los cruces igual sin contexto.</li>
        </ul>

        <h4>Aprende con videos</h4>
        <VideoCard
          video={{
            id: "macd-cruces-histograma",
            title: "MACD explicado: Cruces, histograma y divergencias",
            channel: "Trading Latino",
            lang: "ES",
            url: "https://www.youtube.com/results?search_query=MACD%20cruces%20histograma%20divergencias%20espa%C3%B1ol",
            note: "Búsqueda verificada. Presta atención al histograma y divergencias.",
          }}
        />

        <Quiz
          questions={[
            {
              id: "m1",
              question: "¿Qué componentes tiene el MACD (12,26,9)?",
              options: [
                "Solo línea MACD",
                "Línea MACD, línea de señal y histograma",
                "RSI y medias",
                "Volumen y ATR",
              ],
              answer: 1,
              explanation:
                "MACD = línea MACD, línea de señal (EMA9) y histograma.",
            },
            {
              id: "m2",
              question: "¿Qué indica histograma positivo?",
              options: [
                "Presión vendedora",
                "Línea MACD por encima de línea de señal",
                "Siempre reversión",
                "Sin impulso",
              ],
              answer: 1,
              explanation:
                "Histograma positivo = MACD > señal → impulso alcista.",
            },
            {
              id: "m3",
              question: "¿Por qué observar el histograma (no solo cruce)?",
              options: [
                "Muestra la fuerza/aceleración del impulso",
                "Cambia colores por arte",
                "Solo para decoración",
                "Indica horario",
              ],
              answer: 0,
              explanation:
                "Histograma revela si impulso se fortalece o debilita.",
            },
          ]}
        />
      </div>
    ),
  },
  {
    id: "volumen",
    title: "Volumen y volatilidad",
    description:
      "El volumen confirma los movimientos. El ATR mide la volatilidad para colocar stops y targets con base real.",
    shortDescription:
      "Confirmación con volumen, ATR, stops y volatilidad.",
    level: "Intermedio",
    time: "20-30 min",
    content: (
        <h3>Volumen</h3>
        <p>
          El volumen representa la cantidad negociada en el período. Es uno de
          los mejores confirmadores de un movimiento.
        </p>
        <ul>
          <li>
            <strong>Ruptura con volumen:</strong> Más creíble, mayor probabilidad
            de continuación.
          </li>
          <li>
            <strong>Ruptura con bajo volumen:</strong> Mayor probabilidad de falso
            breakout.
          </li>
          <li>
            <strong>Reversión con volumen:</strong> Indica mayor convicción.
          </li>
          <li>
            <strong>Agotamiento:</strong> Subidas con volumen decreciente pueden
            señalar fin de impulso.
          </li>
        </ul>

        <h3>ATR (Average True Range)</h3>
        <p>
          El ATR mide la volatilidad promedio en un período (común 14). No indica
          dirección, indica <strong>amplitud</strong> esperada.
        </p>
        <ul>
          <li>
            <strong>ATR alto:</strong> Mercado volátil → stops y targets más
            amplios.
          </li>
          <li>
            <strong>ATR bajo:</strong> Mercado comprimido → posible expansión
            (breakout), stops más ajustados pero mayor riesgo de barrido.
          </li>
          <li>
            <strong>Uso práctico:</strong> Colocar SL ligeramente fuera del rango
            reciente (basado en ATR), TP según RR realista.
          </li>
        </ul>

        <h4>Errores comunes</h4>
        <ul>
          <li>Entrar en ruptura sin confirmar volumen.</li>
          <li>Usar stops fijos sin considerar volatilidad.</li>
          <li>Ignorar compresión (ATR bajo) antes de expansión.</li>
        </ul>

        <h4>Aprende con videos</h4>
        <VideoCard
          video={{
            id: "volumen-atr",
            title: "Volumen y ATR: Confirmación, stops y volatilidad",
            channel: "Trading Latino",
            lang: "ES",
            url: "https://www.youtube.com/results?search_query=volumen%20confirmaci%C3%B3n%20ATR%20stop%20loss%20espa%C3%B1ol",
            note: "Búsqueda verificada. Enfócate en ATR para stops/targets.",
          }}
        />

        <Quiz
          questions={[
            {
              id: "v1",
              question: "¿Por qué es importante el volumen en una ruptura?",
              options: [
                "No importa",
                "Confirma convicción y reduce probabilidad de falso breakout",
                "Solo indica horario",
                "Cambia el indicador RSI",
              ],
              answer: 1,
              explanation:
                "Alto volumen en ruptura sugiere mayor participación y convicción.",
            },
            {
              id: "v2",
              question: "¿Qué mide el ATR?",
              options: [
                "Dirección del mercado",
                "Volatilidad/amplitud promedio",
                "Sobrecompra/sobreventa",
                "Tendencia exacta",
              ],
              answer: 1,
              explanation: "ATR mide rango verdadero promedio, no dirección.",
            },
            {
              id: "v3",
              question: "ATR bajo puede indicar...",
              options: [
                "Mercado muy volátil",
                "Compresión que puede preceder expansión",
                "Tendencia imposible",
                "Solo lateral eterno",
              ],
              answer: 1,
              explanation:
                "Tras compresión con ATR bajo, suele haber expansión con mayor movimiento.",
            },
          ]}
        />
      </div>
    ),
  },
  {
    id: "analisis",
    title: "Análisis inteligente de mercado",
    description:
      "Combina estructura, tendencia, impulso y volatilidad para generar análisis probabilístico con confluencia e invalidación.",
    shortDescription:
      "Confluencia, escenarios condicionados, riesgos e invalidación.",
    level: "Intermedio-Avanzado",
    time: "30-40 min",
    content: (
        <h3>Análisis Determinista</h3>
        <p>
          Un buen análisis combina estructura, tendencia, impulso, volatilidad y
          confirmación. El enfoque es probabilístico, no predictivo.
        </p>

        <h4>Elementos a evaluar</h4>
        <ul>
          <li>
            <strong>Estructura:</strong> Zonas, máximos/mínimos, rupturas, HH/HL
            o LH/LL.
          </li>
          <li>
            <strong>Tendencia:</strong> Dirección con EMAs 20/50/200 y precio.
          </li>
          <li>
            <strong>Impulso:</strong> RSI, MACD e histograma.
          </li>
          <li>
            <strong>Volatilidad/volumen:</strong> ATR y confirmación de volumen.
          </li>
          <li>
            <strong>Contexto:</strong> Temporalidad, sesgo general y niveles clave.
          </li>
        </ul>

        <h4>Cómo leer el análisis de CryptoScope</h4>
        <ul>
          <li>
            <strong>Resumen:</strong> Sesgo general y estado del mercado.
          </li>
          <li>
            <strong>Observaciones:</strong> Hallazgos por indicador/estructura.
          </li>
          <li>
            <strong>Riesgos:</strong> Señales contradictorias, volatilidad alta,
            zonas conflictivas.
          </li>
          <li>
            <strong>Escenario técnico:</strong> Escenario condicionado con mayor
            probabilidad, no garantía.
          </li>
        </ul>

        <h4>Principios</h4>
        <ul>
          <li>
            <strong>Probabilidad &gt; certeza:</strong> Trabaja con escenarios
            ponderados.
          </li>
          <li>
            <strong>Confirmación primero:</strong> Espera confluencia antes de
            entrar.
          </li>
          <li>
            <strong>Invalidación clara:</strong> Define qué invalida tu tesis.
          </li>
        </ul>

        <h4>Aprende con videos</h4>
        <VideoCard
          video={{
            id: "analisis-confluencia",
            title: "Análisis técnico con confluencia: Estructura + Indicadores",
            channel: "Trading Latino",
            lang: "ES",
            url: "https://www.youtube.com/results?search_query=an%C3%A1lisis%20t%C3%A9cnico%20confluencia%20estructura%20indicadores%20espa%C3%B1ol",
            note: "Búsqueda verificada. Enfócate en confluencia e invalidación.",
          }}
        />

        <Quiz
          questions={[
            {
              id: "a1",
              question: "¿Por qué combinar varios indicadores?",
              options: [
                "Para complicar",
                "Para buscar confluencia y filtrar señales falsas",
                "Siempre dan misma señal",
                "No necesario",
              ],
              answer: 1,
              explanation:
                "Confluencia aumenta probabilidad, reduce falsos positivos.",
            },
            {
              id: "a2",
              question: "¿Qué significa 'escenario condicionado'?",
              options: [
                "Garantía de beneficio",
                "Escenario más probable dado contexto, sujeto a invalidación",
                "Solo para expertos",
                "Sin riesgo",
              ],
              answer: 1,
              explanation:
                "Es probabilístico, no determinista. Debe tenerse invalidación.",
            },
            {
              id: "a3",
              question: "¿Cuándo conviene ignorar una señal de indicador?",
              options: [
                "Nunca",
                "Cuando contradice estructura fuerte o contexto de riesgo",
                "Siempre que quiera entrar",
                "Solo en fines de semana",
              ],
              answer: 1,
              explanation:
                "La estructura/tendencia dominante suele tener mayor peso.",
            },
          ]}
        />
      </div>
    ),
  },
  {
    id: "tactico",
    title: "Plan táctico y gestión del riesgo",
    description:
      "Cómo crear un plan con entrada, stop, take profit y gestión de riesgo. RR, sizing y psicología para operar con disciplina.",
    shortDescription:
      "RR, position sizing, disciplina y gestión emocional.",
    level: "Intermedio-Avanzado",
    time: "30-40 min",
    content: (
        <h3>Gestión de Riesgo</h3>
        <p>
          El objetivo no es acertar todas las operaciones, es preservar capital y
          tener edge con RR positivo a largo plazo.
        </p>

        <h4>Elementos de un plan</h4>
        <ul>
          <li>
            <strong>Precio de entrada:</strong> Zona válida (no precio exacto),
            preferir entrada con confluencia.
          </li>
          <li>
            <strong>Stop loss:</strong> Fuera de estructura/invalidez. Colocar
            donde tu tesis se invalida, no emocionalmente.
          </li>
          <li>
            <strong>Take profit:</strong> Objetivos lógicos (zonas de liquidez,
            FVG, resistencia/soporte previa).
          </li>
          <li>
            <strong>Razón riesgo/beneficio (RR):</strong> Relación riesgo/beneficio.
            Ej. 1:2 = arriesgas $1 para ganar $2.
          </li>
          <li>
            <strong>Tamaño de posición:</strong> Basado en % de capital arriesgado
            (no en % de cuenta a entrar).
          </li>
        </ul>

        <h4>Reglas prácticas</h4>
        <ul>
          <li>
            <strong>Riesgo por operación:</strong> 0.5% - 1% de capital total
            (conservador). Máximo 1-2% en casos excepcionales.
          </li>
          <li>
            <strong>RR mínimo:</strong> Buscar RR ≥ 1:1.5, ideal ≥ 1:2 cuando
            sea razonable.
          </li>
          <li>
            <strong>No promediar pérdidas:</strong> Evitar añadir a operación
            perdedora.
          </li>
          <li>
            <strong>Gestión emocional:</strong> Seguir plan, aceptar pérdida como
            coste de hacer negocios.
          </li>
          <li>
            <strong>Registro:</strong> Llevar diario con entrada, RR, resultado y
            lecciones.
          </li>
        </ul>

        <h4>Calcular riesgo (ejemplo)</h4>
        <p>
          Si capital = $1000, riesgo 1% = $10. Si SL = 2% desde entrada, tamaño
          de posición = ($10 / 0.02) = $500 (apropiado al riesgo).
        </p>

        <h4>Errores comunes</h4>
        <ul>
          <li>Arriesgar 5-10% por operación.</li>
          <li>Colocar SL muy cerca (barrido) o sin lógica.</li>
          <li>Operar sin RR definido o con RR &lt; 1.</li>
          <li>Buscar recuperar pérdidas impulsivamente.</li>
        </ul>

        <h4>Aprende con videos</h4>
        <VideoCard
          video={{
            id: "gestion-riesgo-rr",
            title: "Gestión de riesgo, RR, sizing y psicología",
            channel: "Trading Latino",
            lang: "ES",
            url: "https://www.youtube.com/results?search_query=gesti%C3%B3n%20de%20riesgo%20risk%20reward%20position%20sizing%20psicolog%C3%ADa%20trading%20espa%C3%B1ol",
            note: "Búsqueda verificada. Enfócate en position sizing y RR.",
          }}
        />

        <Quiz
          questions={[
            {
              id: "t1",
              question: "¿Cuánto riesgo es razonable por operación para principiantes?",
              options: ["5-10% del capital", "0.5% - 1% del capital", "50% del capital", "Todo lo que tengas"],
              answer: 1,
              explanation:
                "Pequeño riesgo por operación permite sobrevivir rachas perdedoras.",
            },
            {
              id: "t2",
              question: "¿Qué significa RR 1:2?",
              options: [
                "Arriesgas 2 para ganar 1",
                "Arriesgas 1 para ganar 2",
                "Sin relación",
                "Solo en forex",
              ],
              answer: 1,
              explanation: "Por cada unidad arriesgada, esperas ganar 2 unidades.",
            },
            {
              id: "t3",
              question: "¿Dónde debe estar el Stop Loss?",
              options: [
                "En un número redondo arbitrario",
                "Donde tu tesis se invalida (fuera de estructura)",
                "Siempre 1%",
                "Nunca necesario",
              ],
              answer: 1,
              explanation:
                "SL debe invalidar la idea, no ser arbitrario.",
            },
          ]}
        />
      </div>
    ),
  },
];

export function AcademyView() {
  const [hash, setHash] = useState(
    () => window.location.hash.replace("#", "") || ""
  );
  const [view, setView] = useState<"home" | "module">(() => {
    const h = window.location.hash.replace("#", "");
    return h && modules.some((m) => m.id === h) ? "module" : "home";
  });

  useEffect(() => {
    const onHashChange = () => {
      const h = window.location.hash.replace("#", "");
      setHash(h);
      if (h && modules.some((m) => m.id === h)) {
        setView("module");
      } else {
        setView("home");
      }
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const currentModule =
    modules.find((m) => m.id === hash) || (modules[0] as AcademyModule);
  const currentIndex = modules.findIndex((m) => m.id === currentModule.id);
  const prevModule = currentIndex > 0 ? modules[currentIndex - 1] : null;
  const nextModule =
    currentIndex >= 0 && currentIndex < modules.length - 1
      ? modules[currentIndex + 1]
      : null;

  const goToModule = (id: string) => {
    window.location.hash = id;
    setView("module");
    setHash(id);
  };

  const goToHome = () => {
    window.location.hash = "";
    setView("home");
    setHash("");
  };

  const goToDashboard = () => {
    window.location.href = "dashboard.html";
  };

  if (view === "home") {
    return (
      <div className="academy-view">
        <header className="academy-header">
          <div className="academy-header__left">
            <div className="academy-brand">
              <img
                src={academyLogo}
                alt="CryptoScope Academy"
                className="academy-brand__logo"
              />
              <div className="academy-brand__text">
                <span className="academy-brand__title">CryptoScope Academy</span>
                <span className="academy-brand__subtitle">
                  Aprende análisis técnico, interpreta el mercado y gestiona el riesgo
                </span>
              </div>
            </div>
          </div>
          <div className="academy-header__right">
            <button
              type="button"
              className="button button--ghost button--sm"
              onClick={goToDashboard}
            >
              Volver al dashboard
            </button>
          </div>
        </header>

        <main className="academy-main academy-main--home">
          <section className="academy-hero">
            <div className="academy-hero__content">
              <span className="academy-hero__eyebrow">Centro de aprendizaje</span>
              <h1 className="academy-hero__title">Domina el análisis técnico</h1>
              <p className="academy-hero__desc">
                Formación práctica y profesional para leer gráficos, usar
                indicadores clave, gestionar el riesgo y tomar decisiones con mayor
                criterio.
              </p>
            </div>
          </section>

          <section className="academy-grid-section">
            <div className="academy-grid-section__header">
              <h2>Programas formativos</h2>
              <p>Elige un módulo para comenzar</p>
            </div>
            <div className="academy-modules-grid">
              {modules.map((module, idx) => (
                <article key={module.id} className="academy-module-card">
                  <div className="academy-module-card__header">
                    <span className="academy-module-card__number">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="academy-module-card__level">{module.level}</span>
                  </div>
                  <h3 className="academy-module-card__title">{module.title}</h3>
                  <p className="academy-module-card__desc">
                    {module.shortDescription}
                  </p>
                  <div className="academy-module-card__meta">
                    <span>⏱ {module.time}</span>
                  </div>
                  <button
                    type="button"
                    className="button button--primary academy-module-card__cta"
                    onClick={() => goToModule(module.id)}
                  >
                    Comenzar módulo
                  </button>
                </article>
              ))}
            </div>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="academy-view">
      <header className="academy-header">
        <div className="academy-header__left">
          <div className="academy-brand">
            <img
              src={academyLogo}
              alt="CryptoScope Academy"
              className="academy-brand__logo"
            />
            <div className="academy-brand__text">
              <span className="academy-brand__title">CryptoScope Academy</span>
              <span className="academy-brand__subtitle">
                Aprende análisis técnico, interpreta el mercado y gestiona el riesgo
              </span>
            </div>
          </div>
        </div>
        <div className="academy-header__right">
          <button
            type="button"
            className="button button--ghost button--sm"
            onClick={goToHome}
          >
            Volver a portada
          </button>
          <button
            type="button"
            className="button button--ghost button--sm"
            onClick={goToDashboard}
          >
            Volver al dashboard
          </button>
        </div>
      </header>

      <main className="academy-main">
        {/* Module navigation */}
        <div className="academy-navigation">
          <div className="academy-nav">
            {modules.map((module) => {
              const isCurrent = module.id === currentModule.id;
              return (
                <button
                  key={module.id}
                  type="button"
                  className={
                    isCurrent ? "academy-nav__item active" : "academy-nav__item"
                  }
                  onClick={() => goToModule(module.id)}
                  aria-current={isCurrent ? "page" : undefined}
                >
                  {module.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Current module content */}
        <div className="academy-module-content">
          <div className="academy-module-content__top">
            <button
              type="button"
              className="button button--ghost button--sm"
              onClick={goToHome}
            >
              ← Volver a portada
            </button>
          </div>
          {currentModule.content}

          {(prevModule || nextModule) && (
            <div className="academy-module-nav">
              <div>
                {prevModule && (
                  <button
                    type="button"
                    className="button button--ghost button--sm"
                    onClick={() => goToModule(prevModule.id)}
                  >
                    ← {prevModule.title}
                  </button>
                )}
              </div>
              <div>
                {nextModule && (
                  <button
                    type="button"
                    className="button button--ghost button--sm"
                    onClick={() => goToModule(nextModule.id)}
                  >
                    {nextModule.title} →
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}