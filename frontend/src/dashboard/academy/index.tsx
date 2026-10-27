import React from "react";

interface AcademyModule {
  id: string;
  title: string;
  description: string;
  content: React.ReactNode;
}

const modules: AcademyModule[] = [
  {
    id: "fundamentos",
    title: "Fundamentos del gráfico",
    description:
      "Aprende los elementos básicos de un gráfico de velas japonesas y cómo leer la información del mercado.",
    content: (
      <div className="academy-module">
        <h3>Velas Japonesas</h3>
        <p>Las velas muestran cuatro precios importantes en un período:</p>
        <ul>
          <li>
            <strong>Open (Apertura):</strong> Precio al inicio del período
          </li>
          <li>
            <strong>High (Máximo):</strong> precio más alto alcanzado
          </li>
          <li>
            <strong>Low (Mínimo):</strong> precio más bajo alcanzado
          </li>
          <li>
            <strong>Close (Cierre):</strong> precio al final del período
          </li>
        </ul>
        <p>
          El cuerpo rojo indica cierre menor al apertura (bajista), y el cuerpo
          verde indica cierre mayor al apertura (alcista).
        </p>
      </div>
    ),
  },
  {
    id: "ema",
    title: "Medias móviles EMA",
    description:
      "Las EMA ponen más peso en los precios recientes, a diferencia de las SMA que tratan todos los precios por igual. Te ayudan a identificar la tendencia y posibles puntos de entrada/salida.",
    content: (
      <div className="academy-module">
        <h3>¿Qué es una EMA?</h3>
        <p>
          La Exponential Moving Average (EMA) da más importancia a los precios
          récents, lo que la hace más sensible a la nueva información que una media
          simple (SMA).
        </p>
        <p>En CryptoScope usamos tres EMA principales:</p>
        <ul>
          <li>
            <strong>EMA 20:</strong> Tendencia de corto plazo (rapida)
          </li>
          <li>
            <strong>EMA 50:</strong> Tendencia de mediano plazo
          </li>
          <li>
            <strong>EMA 200:</strong> Tendencia a largo plazo
          </li>
        </ul>
        <p>
          Cuando la EMA rápida cruza por encima de la lenta, señal de compra
          (alcista). Cuando cruza por debajo, señal de venta (bajista).
        </p>
      </div>
    ),
  },
  {
    id: "rsi",
    title: "RSI",
    description:
      "El Índice de Fuerza Relativa mide la velocidad y magnitud de los cambios de precio. Es uno de los indicadores más utilizados para identificar condiciones de sobrecompra y sobreventa.",
    content: (
      <div className="academy-module">
        <h3>RSI 14</h3>
        <p>
          El RSI se calcula en una escala de 0 a 100. Por encima de 70 indica
          sobrecompra (posible reversión bajista). Por debajo de 30 indica
          sobreventa (posible reversión alcista). Zona neutral entre 40-60.
        </p>
        <p>Se usa periodo 14 por defecto, pero se puede ajustar.</p>
      </div>
    ),
  },
  {
    id: "macd",
    title: "MACD",
    description:
      "Convergencia/Divergencia de Medias Móviles. Este indicador combina dos EMAS y un histograma para mostrar la fuerza del impulso y posibles cambios de tendencia.",
    content: (
      <div className="academy-module">
        <h3>MACD (12, 26, 9)</h3>
        <p>
          El MACD consta de tres partes: línea MACD (EMA rápida 12 menos EMA lenta
          26), línea de señal (EMA de 9 períodos de la línea MACD) y histograma
          (diferencia entre la línea MACD y la señal).
        </p>
        <p>
          Cuándo operar: Cuando la línea MACD cruza por encima de la señal, señal
          alcista. Cuando cruza por debajo, señal bajista.
        </p>
      </div>
    ),
  },
  {
    id: "volumen",
    title: "Volumen y volatilidad",
    description:
      "El volumen confirma los movimientos de precio. Un precio en alza con alto volumen es más creíble que uno con volumen bajo. El ATR mide la volatilidad promedio.",
    content: (
      <div className="academy-module">
        <h3>Volumen y ATR</h3>
        <p>
          <strong>Volumen:</strong> Número de títulos negociados. Alto volumen en
          movimientos de precio sugiere fuerte convicción del mercado.
        </p>
        <p>
          <strong>ATR (Average True Range):</strong> Mide la volatilidad promedio.
          Ayuda a establecer stops y targets basados en la volatilidad real del
          activo, no en números arbitrarios.
        </p>
        <p>
          Un ATR alto = mercado más volátil = stops y targets más amplios.
        </p>
      </div>
    ),
  },
  {
    id: "analisis",
    title: "Análisis inteligente de mercado",
    description:
      "Combina múltiples indicadores y factores para generar un análisis determinista del mercado, identificando tendencias, observaciones, riesgos y escenarios técnicos probables.",
    content: (
      <div className="academy-module">
        <h3>Análisis Determinista</h3>
        <p>
          El análisis de CryptoScope procesa automáticamente los indicadores
          (EMA, RSI, MACD, ATR) para generar:
        </p>
        <ul>
          <li>Resumen del mercado actual</li>
          <li>Observaciones específicas por indicador</li>
          <li>Riesgos identificados (señales contradictorias, volatilidad alta)</li>
          <li>Escenario técnico condicionado</li>
        </ul>
        <p>
          El análisis se actualiza cada vez que cambian el símbolo, temporalidad o
          se reciben nuevas velas.
        </p>
      </div>
    ),
  },
  {
    id: "tactico",
    title: "Plan táctico y gestión del riesgo",
    description:
      "Cómo crear un plan de operación con entradas, stops y targets basados en tu análisis y tolerancia al riesgo. La relación riesgo/beneficio es clave para la rentabilidad a largo plazo.",
    content: (
      <div className="academy-module">
        <h3>Gestión de Riesgo</h3>
        <p>Un plan de trading sólido incluye:</p>
        <ul>
          <li>
            <strong>Precio de entrada:</strong> Donde entra en la operación
          </li>
          <li>
            <strong>Stop loss:</strong> Donde sale si el mercado va en su contra
            (limita el riesgo)
          </li>
          <li>
            <strong>Take profit:</strong> Donde toma ganancias (objetivo de beneficio)
          </li>
          <li>
            <strong>Razón riesgo/beneficio:</strong> La relación entre lo que arriesgas
            y lo que ganas (ej. 1:2 significa que por cada $1 arriesgas, esperas
            ganar $2)
          </li>
          <li>
            <strong>Tamaño de posición:</strong> Cuánto capital asignar basándote en
            tu riesgo percentual
          </li>
        </ul>
        <p>Nunca arriesgues más del 1-2% de tu capital total en una sola operación.</p>
      </div>
    ),
  },
];

export function AcademyView() {
  const hash = window.location.hash.replace("#", "") || "fundamentos";
  const currentModule = modules.find((m) => m.id === hash) || modules[0] as AcademyModule;

  return (
    <div className="academy-view">
      <header className="academy-header">
        <div className="academy-header__left">
          <button
            type="button"
            className="button button--ghost button--sm back-button"
            onClick={() => {
              window.location.hash = "fundamentos";
            }}
          >
            Regresar al dashboard
          </button>
        </div>
        <div className="academy-header__right">
          <span className="academy-header__title">CryptoScope Academy</span>
        </div>
      </header>

      <main className="academy-main">
        {/* Module navigation */}
        <div className="academy-navigation">
          <div className="academy-nav">
            {modules.map((module) => {
              const isCurrent = module.id === hash;
              return (
                <button
                  key={module.id}
                  className={
                    isCurrent ? "academy-nav__item active" : "academy-nav__item"
                  }
                  onClick={() => {
                    window.location.hash = module.id;
                  }}
                >
                  {module.title}
                </button>
              );
            })}
          </div>
        </div>

        {/* Current module content */}
        <div className="academy-module-content">
          <h2>{currentModule.title}</h2>
          <p>{currentModule.description}</p>
          {currentModule.content}
        </div>
      </main>
    </div>
  );
}