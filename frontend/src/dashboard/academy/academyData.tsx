import type { ReactNode } from "react";
import {
  CandlestickExample,
  ConfluenceExample,
  EmaExample,
  MacdExample,
  RiskExample,
  RsiExample,
  VolumeExample,
} from "./examples";

export type ScenarioTone = "bullish" | "bearish" | "neutral";

export interface ContentItem {
  term: string;
  text: string;
}

export interface ContentSection {
  id: string;
  title: string;
  intro?: string;
  items: ContentItem[];
  note?: string;
}

export interface Scenario {
  title: string;
  text: string;
  tone: ScenarioTone;
}

export interface VideoItem {
  id: string;
  title: string;
  channel: string;
  description: string;
  url: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: readonly string[];
  answer: number;
  explanation: string;
}

export interface AcademyModule {
  id: string;
  title: string;
  shortDescription: string;
  description: string;
  level: string;
  time: string;
  minutes: number;
  icon: ReactNode;
  objectives: readonly string[];
  sections: readonly ContentSection[];
  exampleTitle: string;
  exampleCaption: string;
  example: ReactNode;
  scenarios: readonly Scenario[];
  errors: readonly string[];
  tips: readonly string[];
  summary: readonly string[];
  videos: readonly VideoItem[];
  quiz: readonly QuizQuestion[];
}

const candleIcon = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M7 3v3M7 18v3M17 2v4M17 16v5" />
    <rect x="4.5" y="6" width="5" height="12" rx="1" />
    <rect x="14.5" y="6" width="5" height="10" rx="1" />
  </svg>
);

const emaIcon = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3 16.5c2.5 0 3.5-5 6-5s3.5 3 6 3 4-5 6-5" />
    <path d="M3 20c3.5 0 4.5-9 8-9s4 6 10 6" />
    <circle cx="15" cy="14.5" r="1.2" />
  </svg>
);

const rsiIcon = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 17a8 8 0 1 1 16 0" />
    <path d="M12 17 16 9" />
    <path d="M4 13h2M18 13h2M12 5v2" />
  </svg>
);

const macdIcon = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3 12h18" />
    <path d="M6 8v8M10 5v9M14 10v9M18 7v7" />
  </svg>
);

const volumeIcon = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 20V10M9 20V6M14 20v-7M19 20V4" />
    <path d="M4 4h16" />
  </svg>
);

const analysisIcon = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="11" cy="11" r="6" />
    <path d="m16 16 4 4M8.5 11h5M11 8.5v5" />
  </svg>
);

const riskIcon = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 3 20 7v5c0 4.6-3.4 7.7-8 9-4.6-1.3-8-4.4-8-9V7l8-4Z" />
    <path d="m8.5 12 2.2 2.2 4.8-5" />
  </svg>
);

export const modules: readonly AcademyModule[] = [
  {
    id: "fundamentos",
    title: "Fundamentos del gráfico",
    shortDescription:
      "Velas, cuerpos, sombras, Doji y lectura práctica de acción del precio.",
    description:
      "Aprende a leer velas japonesas, identificar cuerpos, sombras y patrones básicos con un enfoque práctico y aplicable al mercado cripto.",
    level: "Principiante",
    time: "25-35 min",
    minutes: 30,
    icon: candleIcon,
    objectives: [
      "Identificar los cuatro precios de una vela: apertura, máximo, mínimo y cierre.",
      "Diferenciar una vela alcista de una bajista y lo que representa cada cuerpo.",
      "Interpretar sombras, rechazos e indecisión sin sacar conclusiones aisladas.",
      "Reconocer patrones básicos como Doji, martillo y envolvente.",
      "Leer una vela dentro de su contexto de estructura, tendencia y temporalidad.",
    ],
    sections: [
      {
        id: "anatomia",
        title: "Anatomía de una vela",
        intro:
          "Cada vela resume el recorrido del precio durante una temporalidad concreta. No es un dibujo decorativo: es una síntesis de cuatro datos verificables.",
        items: [
          {
            term: "Open · apertura",
            text: "Precio al que comienza el período. Es el punto de partida de la batalla entre compradores y vendedores.",
          },
          {
            term: "High · máximo",
            text: "Precio más alto alcanzado durante el período. Marca hasta dónde llegó la intención compradora.",
          },
          {
            term: "Low · mínimo",
            text: "Precio más bajo alcanzado durante el período. Marca hasta dónde llegó la presión vendedora.",
          },
          {
            term: "Close · cierre",
            text: "Precio al final del período. Es el dato más importante para valorar quién ganó ese intervalo.",
          },
        ],
        note:
          "La misma vela puede significar cosas distintas en 5 minutos, 1 hora o 1 día. La temporalidad forma parte de la lectura.",
      },
      {
        id: "cuerpo-sombras",
        title: "Cuerpo, sombras y equilibrio",
        intro:
          "El cuerpo mide el resultado del período; las mechas muestran hasta dónde se movió el precio antes de cerrar.",
        items: [
          {
            term: "Cuerpo amplio",
            text: "Indica una diferencia clara entre apertura y cierre: una de las dos partes dominó el período.",
          },
          {
            term: "Cuerpo pequeño",
            text: "Sugiere indecisión o equilibrio. Por sí solo no anticipa una reversión.",
          },
          {
            term: "Mecha superior",
            text: "Muestra que el precio subió, pero encontró ventas antes de cerrar. Señala rechazo de zonas altas.",
          },
          {
            term: "Mecha inferior",
            text: "Muestra que el precio cayó, pero encontró compras antes de cerrar. Señala rechazo de zonas bajas.",
          },
        ],
        note:
          "Cuerpo verde indica cierre por encima de la apertura; cuerpo rojo indica cierre por debajo. El color no garantiza continuación.",
      },
      {
        id: "contexto",
        title: "Contexto antes que patrón",
        intro:
          "Una vela aislada aporta poca información. La lectura mejora cuando se conecta con la estructura y con el lugar donde aparece.",
        items: [
          {
            term: "Tendencia",
            text: "Una vela alcista dentro de una tendencia bajista puede ser solo un rebote. La dirección dominante pesa.",
          },
          {
            term: "Zona relevante",
            text: "Una reacción en soporte o resistencia tiene más lectura que la misma vela en medio de la nada.",
          },
          {
            term: "Volumen",
            text: "La participación ayuda a distinguir un movimiento con convicción de uno con poca profundidad.",
          },
          {
            term: "Temporalidad superior",
            text: "La referencia de 1 hora o 4 horas suele aportar más contexto que una señal aislada de 1 minuto.",
          },
        ],
      },
      {
        id: "patrones",
        title: "Patrones básicos que conviene reconocer",
        intro:
          "Los patrones son formas de resumir la interacción entre precio y tiempo. No son garantías ni señales automáticas.",
        items: [
          {
            term: "Vela de impulso",
            text: "Cuerpo amplio y mechas pequeñas. Muestra dominio de una de las partes durante el período.",
          },
          {
            term: "Doji",
            text: "Apertura y cierre muy próximos. Refleja indecisión y necesita confirmación posterior.",
          },
          {
            term: "Martillo",
            text: "Cuerpo pequeño con mecha inferior larga. Puede reflejar rechazo de precios bajos, sobre todo en soporte.",
          },
          {
            term: "Envolvente",
            text: "El cuerpo de la vela actual cubre el de la anterior. Gana relevancia cuando aparece en una zona clave.",
          },
        ],
        note:
          "Un patrón sin contexto, sin volumen y sin invalidación clara es solo una forma en el gráfico.",
      },
    ],
    exampleTitle: "Anatomía de una vela japonesa",
    exampleCaption:
      "Ejemplo didáctico: se muestran una vela alcista, una bajista y un Doji. No representan una señal real del mercado.",
    example: <CandlestickExample />,
    scenarios: [
      {
        title: "Vela alcista en soporte",
        tone: "bullish",
        text: "Un cuerpo verde amplio que cierra cerca del máximo, tras una reacción en un soporte trabajado, sugiere que la demanda tomó control del período. Aun así necesita confirmación de estructura.",
      },
      {
        title: "Doji después de un impulso",
        tone: "neutral",
        text: "Un Doji tras varias velas de subida indica pausa e indecisión. No es una señal de venta por sí mismo: puede ser pausa, consolidación o agotamiento.",
      },
      {
        title: "Envolvente bajista en resistencia",
        tone: "bearish",
        text: "Una vela roja que envuelve el cuerpo de la anterior dentro de una resistencia relevante muestra pérdida de control comprador. La confirmación llega con el cierre y con la reacción posterior.",
      },
    ],
    errors: [
      "Operar una vela aislada sin estructura o tendencia de referencia.",
      "Confundir patrones sin volumen ni confirmación posterior.",
      "Ignorar la temporalidad: lo que funciona en 1H puede ser ruido en 5M.",
      "Leer la vela antes del cierre y tratarla como si el resultado ya estuviera confirmado.",
    ],
    tips: [
      "Marca primero las zonas relevantes y después busca la reacción de precio en ellas.",
      "Espera el cierre de la vela antes de considerar el patrón como válido.",
      "Prioriza la confluencia sobre patrones aislados.",
      "Usa una temporalidad superior para definir el contexto y una menor solo para afinar la entrada.",
    ],
    summary: [
      "Una vela resume apertura, máximo, mínimo y cierre en una temporalidad concreta.",
      "El cuerpo indica el resultado; las sombras muestran rechazo y recorrido previo.",
      "El contexto, la estructura y la confirmación pesan más que la forma aislada del patrón.",
    ],
    videos: [
      {
        id: "velas-1",
        title: "Cómo leer velas japonesas con cero experiencia",
        channel: "Soy Mary Inversionista",
        description:
          "Recorrido por la anatomía de la vela, patrones habituales y lectura dentro del contexto del mercado.",
        url: "https://www.youtube.com/watch?v=I9X4C4cWoms",
      },
      {
        id: "velas-2",
        title: "Cómo leer gráficos de velas japonesas en trading",
        channel: "Acción Latina ALT",
        description:
          "Introducción visual a la lectura de velas y a la interpretación de la acción del precio.",
        url: "https://www.youtube.com/watch?v=hxLM_172nRM",
      },
    ],
    quiz: [
      {
        id: "f1",
        question: "¿Qué indica una vela con cierre mayor a la apertura?",
        options: ["Bajista", "Alcista", "Indecisión", "Neutral"],
        answer: 1,
        explanation:
          "Cuando el precio cierra por encima de la apertura, la presión compradora fue mayor durante ese período.",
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
          "El Doji refleja indecisión entre compradores y vendedores porque el precio termina cerca de donde abrió.",
      },
      {
        id: "f3",
        question: "¿Por qué son importantes las sombras?",
        options: [
          "No tienen importancia",
          "Muestran máximos o mínimos rechazados y liquidez",
          "Solo indican volumen",
          "Marcan el horario de la sesión",
        ],
        answer: 1,
        explanation:
          "Las mechas revelan rechazos en niveles clave y muestran hasta dónde llegó el precio antes de cerrar.",
      },
    ],
  },
  {
    id: "ema",
    title: "Medias móviles EMA",
    shortDescription:
      "EMA 20/50/200, cruces, pullbacks y uso en tendencia.",
    description:
      "Las EMA ponen más peso en los precios recientes. Aprende a usar EMA 20, 50 y 200 para identificar tendencia, pullbacks y cruces con confirmación.",
    level: "Principiante-Intermedio",
    time: "25-35 min",
    minutes: 30,
    icon: emaIcon,
    objectives: [
      "Entender la diferencia entre una EMA y una media móvil simple.",
      "Asignar una función clara a las EMA 20, 50 y 200.",
      "Identificar dirección, pendiente y distancia al precio.",
      "Interpretar cruces y pullbacks con confirmación.",
      "Reconocer cuándo las EMA pierden utilidad en un rango lateral.",
    ],
    sections: [
      {
        id: "ema-sma",
        title: "EMA frente a SMA",
        intro:
          "La media móvil exponencial (EMA) da más peso a los datos recientes. Por eso reacciona antes que una media simple (SMA) a los cambios de precio.",
        items: [
          {
            term: "Mayor sensibilidad",
            text: "Al ponderar más lo reciente, la EMA se adapta antes a un cambio de impulso.",
          },
          {
            term: "Más ruido",
            text: "Esa misma sensibilidad puede producir giros frecuentes en mercados laterales.",
          },
          {
            term: "No predice",
            text: "La EMA resume precios pasados. Sirve para contextualizar, no para anticipar con certeza.",
          },
        ],
      },
      {
        id: "periodos",
        title: "Periodos y función en CryptoScope",
        intro:
          "Cada periodo responde a una pregunta distinta. Usarlas juntas ayuda a separar tendencia de corto, medio y largo plazo.",
        items: [
          {
            term: "EMA 20",
            text: "Referencia de corto plazo. Muy sensible; útil para leer impulso y retrocesos cercanos.",
          },
          {
            term: "EMA 50",
            text: "Referencia de medio plazo. Filtra parte del ruido y actúa como zona dinámica.",
          },
          {
            term: "EMA 200",
            text: "Referencia estructural de largo plazo. Una de las primeras lecturas de sesgo general.",
          },
        ],
        note:
          "No existe una combinación universal. La utilidad depende de la temporalidad, del activo y del contexto.",
      },
      {
        id: "direccion",
        title: "Dirección, pendiente y distancia",
        intro:
          "No basta con mirar si el precio está por encima o por debajo. La pendiente y la separación entre medias añaden información.",
        items: [
          {
            term: "Precio sobre las EMA",
            text: "Sesgo alcista mientras el precio respete las medias como apoyo dinámico.",
          },
          {
            term: "Precio bajo las EMA",
            text: "Sesgo bajista mientras las medias actúen como resistencia dinámica.",
          },
          {
            term: "Pendiente",
            text: "EMAs planas suelen indicar ausencia de tendencia clara, aunque el precio esté cruzando de un lado a otro.",
          },
          {
            term: "Separación excesiva",
            text: "Una distancia muy grande puede indicar extensión del movimiento y mayor probabilidad de retroceso, no una entrada automática.",
          },
        ],
      },
      {
        id: "cruces",
        title: "Cruces y pullbacks",
        intro:
          "Los cruces llaman la atención, pero llegan con retraso. Los pullbacks suelen ofrecer una lectura más contextual dentro de una tendencia ya definida.",
        items: [
          {
            term: "Cruce EMA 20/50",
            text: "Puede señalar un cambio de impulso de corto plazo. Necesita confirmación de estructura y volumen.",
          },
          {
            term: "Golden Cross / Death Cross",
            text: "Cruce de EMA 50/200. Es relevante, pero lento; suele leerse mejor en temporalidades altas.",
          },
          {
            term: "Pullback",
            text: "Retroceso del precio hacia la EMA 20 o 50 dentro de una tendencia. Permite buscar entradas con invalidación más cercana.",
          },
          {
            term: "Confirmación",
            text: "Una vela de rechazo, un cambio de estructura o un aumento de volumen pueden validar la reacción.",
          },
        ],
      },
      {
        id: "rangos",
        title: "Rangos laterales y falsas señales",
        intro:
          "En un rango, las medias se cruzan con frecuencia y el precio las atraviesa sin dirección. Es el escenario donde más se castiga operar cruces de forma mecánica.",
        items: [
          {
            term: "EMAs entrelazadas",
            text: "Cuando las medias se agrupan y cambian de orden repetidamente, el mercado no tiene tendencia clara.",
          },
          {
            term: "Precio sin desplazamiento",
            text: "Si el precio oscila dentro de un rango, el cruce de medias puede ser solo ruido.",
          },
          {
            term: "Filtro de estructura",
            text: "Espera una ruptura del rango o una secuencia clara de máximos y mínimos antes de dar peso al cruce.",
          },
        ],
      },
    ],
    exampleTitle: "Cruce de EMA y tendencia",
    exampleCaption:
      "Ejemplo didáctico: el precio mantiene la EMA 200 y la EMA 20 cruza la EMA 50. No es una señal real.",
    example: <EmaExample />,
    scenarios: [
      {
        title: "Precio sobre EMA 200 con pullback a EMA 20",
        tone: "bullish",
        text: "La estructura general es alcista, el precio retrocede hacia la EMA 20 y reacciona. La lectura mejora si el pullback pierde fuerza y aparece confirmación de compra.",
      },
      {
        title: "Cruce EMA 20/50 dentro de un rango",
        tone: "neutral",
        text: "Las medias se cruzan, pero la estructura sigue sin máximos ni mínimos crecientes. Es un cruce de baja calidad: el contexto no acompaña.",
      },
      {
        title: "Rebote rechazado bajo la EMA 200",
        tone: "bearish",
        text: "El precio intenta recuperar la EMA 200, pero la media actúa como resistencia y el impulso se agota. La tendencia de fondo sigue pesando.",
      },
    ],
    errors: [
      "Entrar solo por un cruce, sin contexto de estructura.",
      "Usar EMA en rangos laterales y tratar cada cruce como señal.",
      "Ignorar la pendiente: EMAs planas no definen tendencia.",
      "Interpretar una media como una línea mágica que siempre rebota.",
    ],
    tips: [
      "Define primero la tendencia en una temporalidad superior.",
      "En tendencia, prioriza pullbacks sobre cruces tardíos.",
      "Exige confirmación de vela, estructura o volumen antes de actuar.",
      "Reduce la cantidad de medias para mantener el gráfico legible.",
    ],
    summary: [
      "La EMA pondera más los precios recientes y reacciona antes que la SMA.",
      "EMA 20, 50 y 200 aportan capas de corto, medio y largo plazo.",
      "Los cruces aislados pierden valor en rangos; la estructura y la confirmación son el filtro principal.",
    ],
    videos: [
      {
        id: "ema-1",
        title: "Cómo utilizar las medias móviles, el mejor indicador de trading",
        channel: "Código Trading",
        description:
          "Explicación práctica del uso de medias móviles, su lectura y su aplicación en gráficos.",
        url: "https://www.youtube.com/watch?v=dKxT5y2DthU",
      },
      {
        id: "ema-2",
        title: "¿Operas el cruce de medias móviles? Llegas tarde",
        channel: "Whale Analytics",
        description:
          "Reflexión sobre el retraso de los cruces y los riesgos de operarlos de forma mecánica.",
        url: "https://www.youtube.com/watch?v=yu3iqXEhPQw",
      },
    ],
    quiz: [
      {
        id: "e1",
        question: "¿Cuál EMA es más reactiva a los precios recientes?",
        options: ["EMA 200", "SMA 200", "EMA 20", "Todas igual"],
        answer: 2,
        explanation: "Una EMA de menor periodo es más sensible al precio reciente.",
      },
      {
        id: "e2",
        question: "En una tendencia alcista clara, ¿qué suele ocurrir?",
        options: [
          "El precio siempre queda debajo de todas las EMAs",
          "El precio tiende a respetar pullbacks hacia EMA 20/50",
          "Las EMAs se cruzan constantemente",
          "No hay relación entre precio y medias",
        ],
        answer: 1,
        explanation:
          "En tendencia, las EMAs actúan como zonas dinámicas de apoyo y los retrocesos suelen ser más ordenados.",
      },
      {
        id: "e3",
        question: "¿Cuándo conviene tener más cautela con cruces de EMAs?",
        options: [
          "En tendencia fuerte",
          "En rango lateral o sin pendiente",
          "Después de una ruptura",
          "Nunca",
        ],
        answer: 1,
        explanation:
          "En rangos laterales los cruces generan muchas señales falsas y el precio no mantiene dirección.",
      },
    ],
  },
  {
    id: "rsi",
    title: "RSI",
    shortDescription:
      "Sobrecompra/sobreventa, divergencias y confirmación.",
    description:
      "El Índice de Fuerza Relativa mide la velocidad y magnitud de los cambios de precio. Aprende a usar RSI, divergencias y evitar falsas señales.",
    level: "Principiante-Intermedio",
    time: "20-30 min",
    minutes: 25,
    icon: rsiIcon,
    objectives: [
      "Entender qué mide el RSI y qué no mide.",
      "Interpretar las zonas de sobrecompra y sobreventa como alertas.",
      "Detectar divergencias entre precio e indicador.",
      "Usar el RSI dentro de una tendencia sin contradecirla mecánicamente.",
      "Combinar RSI con estructura, EMA y volumen.",
    ],
    sections: [
      {
        id: "escala",
        title: "Escala y configuración",
        intro:
          "El RSI es un oscilador que se mueve entre 0 y 100. En CryptoScope se utiliza el periodo clásico de 14, aunque el concepto se mantiene con otras configuraciones.",
        items: [
          {
            term: "Rango 0-100",
            text: "Valores altos indican impulso alcista reciente; valores bajos, impulso bajista reciente.",
          },
          {
            term: "Línea media 50",
            text: "No es una frontera absoluta, pero ayuda a leer el equilibrio entre compradores y vendedores.",
          },
          {
            term: "Configuración",
            text: "Un periodo más corto reacciona antes y genera más señales; uno más largo suaviza la lectura.",
          },
        ],
      },
      {
        id: "zonas",
        title: "Sobrecompra y sobreventa",
        intro:
          "Los niveles 70 y 30 son referencias de alerta, no órdenes automáticas de venta o compra.",
        items: [
          {
            term: "RSI > 70",
            text: "Sobrecompra: el precio subió con fuerza. Puede seguir subiendo en una tendencia potente.",
          },
          {
            term: "RSI < 30",
            text: "Sobreventa: el precio cayó con fuerza. Puede seguir cayendo si la tendencia bajista es dominante.",
          },
          {
            term: "Zona 40-60",
            text: "Zona neutral. En tendencias sanas, el RSI suele encontrar apoyo o resistencia alrededor de la línea media.",
          },
        ],
        note:
          "Un RSI en sobrecompra puede permanecer ahí durante mucho tiempo. La zona extrema describe intensidad, no un cronómetro de reversión.",
      },
      {
        id: "divergencias",
        title: "Divergencias",
        intro:
          "Una divergencia aparece cuando el precio y el RSI dejan de confirmarse. Es una pista de pérdida de fuerza, no una señal completa.",
        items: [
          {
            term: "Divergencia bajista",
            text: "El precio marca un máximo más alto y el RSI un máximo más bajo. Sugiere que el impulso no acompaña al nuevo precio.",
          },
          {
            term: "Divergencia alcista",
            text: "El precio marca un mínimo más bajo y el RSI un mínimo más alto. Sugiere que la presión vendedora pierde intensidad.",
          },
          {
            term: "Confirmación",
            text: "Sin ruptura de estructura, patrón de vela o aumento de volumen, la divergencia puede tardar mucho en resolverse.",
          },
        ],
        note:
          "No todas las divergencias se resuelven con una reversión. Algunas se corrigen con una pausa o una consolidación.",
      },
      {
        id: "tendencia",
        title: "RSI dentro de una tendencia",
        intro:
          "El error más común es vender solo porque el RSI supera 70 en una tendencia alcista fuerte, o comprar solo porque cae por debajo de 30 en una tendencia bajista.",
        items: [
          {
            term: "Tendencia alcista",
            text: "El RSI puede oscilar entre 40 y 80. Los retrocesos hacia la zona media pueden ser oportunidades de continuación, no de reversión.",
          },
          {
            term: "Tendencia bajista",
            text: "El RSI puede quedarse entre 20 y 60. Los rebotes hacia la zona media pueden ser solo pausas dentro de la caída.",
          },
          {
            term: "Lectura relativa",
            text: "Compara el RSI con la estructura y con las EMAs antes de decidir si la señal extrema tiene sentido.",
          },
        ],
      },
      {
        id: "confluencia",
        title: "Uso con confluencia",
        intro:
          "El RSI gana valor cuando no se usa solo. Su mejor función es confirmar o contradecir una tesis que ya tiene contexto.",
        items: [
          {
            term: "Estructura",
            text: "Una divergencia en una resistencia relevante tiene más peso que una divergencia en medio de un rango.",
          },
          {
            term: "EMAs",
            text: "Si el precio respeta la EMA 50 en tendencia, un RSI fuerte puede ser continuación, no agotamiento.",
          },
          {
            term: "Volumen",
            text: "Un rechazo con volumen creciente aporta más información que un RSI extremo aislado.",
          },
        ],
      },
    ],
    exampleTitle: "Divergencia en el RSI",
    exampleCaption:
      "Ejemplo didáctico: el precio hace un máximo más alto mientras el RSI hace uno más bajo. Es una alerta de debilidad, no una orden de venta.",
    example: <RsiExample />,
    scenarios: [
      {
        title: "Sobrecompra en tendencia fuerte",
        tone: "neutral",
        text: "El RSI supera 70, pero el precio sigue haciendo máximos y las EMAs mantienen pendiente alcista. La sobrecompra describe intensidad; no invalida la tendencia por sí sola.",
      },
      {
        title: "Divergencia bajista en resistencia",
        tone: "bearish",
        text: "El precio intenta un nuevo máximo en una resistencia, el RSI no lo confirma y aparece un rechazo. La confluencia refuerza la cautela, pero todavía falta invalidación estructural.",
      },
      {
        title: "Sobreventa con soporte y volumen",
        tone: "bullish",
        text: "El RSI cae por debajo de 30 cerca de un soporte trabajado y el precio muestra una vela de rechazo con volumen. La señal gana sentido por el contexto, no por el nivel aislado.",
      },
    ],
    errors: [
      "Vender solo porque el RSI supera 70 en una tendencia alcista.",
      "Comprar solo porque el RSI cae por debajo de 30 en una tendencia bajista.",
      "Ignorar la divergencia hasta que la estructura ya se ha roto.",
      "Usar el RSI como si fuera un predictor exacto de techos y suelos.",
    ],
    tips: [
      "Trata 70 y 30 como zonas de atención, no como disparadores.",
      "Busca la divergencia en zonas relevantes, no en cualquier punto del gráfico.",
      "Confirma con estructura, vela o volumen antes de actuar.",
      "Observa la línea 50 para entender el equilibrio del impulso.",
    ],
    summary: [
      "El RSI mide la fuerza relativa reciente en una escala de 0 a 100.",
      "Sobrecompra y sobreventa son alertas de intensidad, no señales automáticas.",
      "Las divergencias avisan de pérdida de impulso, pero necesitan confirmación.",
    ],
    videos: [
      {
        id: "rsi-1",
        title: "Indicador RSI en trading: ¿cómo usarlo? Ejemplo práctico",
        channel: "Novatos Trading Club",
        description:
          "Explicación del indicador, sus niveles habituales y ejemplos de lectura con divergencias.",
        url: "https://www.youtube.com/watch?v=EFXnu9ytqqs",
      },
      {
        id: "rsi-2",
        title: "Divergencia en trading: ¿funciona o es una trampa?",
        channel: "Alvaro Fernandez Canteli",
        description:
          "Análisis del uso de divergencias y de los riesgos de interpretarlas como señales aisladas.",
        url: "https://www.youtube.com/watch?v=5KP_qQ9BRFk",
      },
    ],
    quiz: [
      {
        id: "r1",
        question: "¿Qué valor suele considerarse sobrecompra en RSI 14?",
        options: ["Menor a 20", "Mayor a 70", "Entre 40-60", "Mayor a 90 siempre"],
        answer: 1,
        explanation:
          "Tradicionalmente, por encima de 70 se habla de sobrecompra, entendida como zona de alerta.",
      },
      {
        id: "r2",
        question: "¿Qué es una divergencia de RSI?",
        options: [
          "RSI igual al precio",
          "Precio y RSI van en direcciones opuestas",
          "RSI siempre sube con el precio",
          "Solo ocurre en Bitcoin",
        ],
        answer: 1,
        explanation:
          "La divergencia ocurre cuando el precio marca un nuevo extremo, pero el RSI no lo confirma.",
      },
      {
        id: "r3",
        question: "En una tendencia alcista fuerte, ¿es seguro vender solo por RSI > 70?",
        options: [
          "Sí, siempre",
          "No, puede seguir subiendo aunque esté sobrecomprado",
          "Solo en 1 minuto",
          "Siempre es correcto",
        ],
        answer: 1,
        explanation:
          "En tendencias fuertes, el RSI puede permanecer en sobrecompra durante mucho tiempo.",
      },
    ],
  },
  {
    id: "macd",
    title: "MACD",
    shortDescription:
      "Cruces, histograma, divergencias y fuerza del impulso.",
    description:
      "Convergencia/Divergencia de Medias Móviles. Aprende a leer la línea MACD, la señal, el histograma y las divergencias sin operar cruces aislados.",
    level: "Intermedio",
    time: "25-35 min",
    minutes: 30,
    icon: macdIcon,
    objectives: [
      "Identificar los tres componentes del MACD.",
      "Interpretar cruces de línea MACD y señal.",
      "Leer el histograma como medida de fuerza del impulso.",
      "Reconocer divergencias y su contexto.",
      "Evitar operar cruces en rangos laterales.",
    ],
    sections: [
      {
        id: "componentes",
        title: "Componentes del MACD",
        intro:
          "El MACD (12, 26, 9) combina dos medias exponenciales y un suavizado adicional. Su objetivo es mostrar el impulso y los cambios de relación entre medias.",
        items: [
          {
            term: "Línea MACD",
            text: "Diferencia entre la EMA rápida (12) y la EMA lenta (26). Mide la separación entre ambas.",
          },
          {
            term: "Línea de señal",
            text: "EMA de 9 períodos aplicada a la línea MACD. Suaviza el movimiento y genera cruces.",
          },
          {
            term: "Histograma",
            text: "Diferencia entre la línea MACD y la señal. Muestra la fuerza y la aceleración del impulso.",
          },
        ],
      },
      {
        id: "cruces",
        title: "Cruces y línea cero",
        intro:
          "Los cruces describen cambios de impulso; la línea cero describe el equilibrio entre las medias rápida y lenta.",
        items: [
          {
            term: "Cruce al alza",
            text: "La línea MACD cruza por encima de la señal. Sugiere un impulso alcista relativo.",
          },
          {
            term: "Cruce a la baja",
            text: "La línea MACD cruza por debajo de la señal. Sugiere un impulso bajista relativo.",
          },
          {
            term: "Cruce de cero",
            text: "La línea MACD cambia de signo. Indica que la relación entre EMA 12 y EMA 26 se ha invertido.",
          },
        ],
        note:
          "Un cruce no es una entrada automática: su calidad depende de la estructura, la tendencia y la volatilidad.",
      },
      {
        id: "histograma",
        title: "Histograma y fuerza del impulso",
        intro:
          "El histograma no solo muestra dirección: también permite ver si el impulso se acelera o se agota.",
        items: [
          {
            term: "Barras positivas",
            text: "La línea MACD está por encima de la señal. El impulso relativo es alcista.",
          },
          {
            term: "Barras negativas",
            text: "La línea MACD está por debajo de la señal. El impulso relativo es bajista.",
          },
          {
            term: "Barras crecientes",
            text: "El impulso gana fuerza en la dirección actual.",
          },
          {
            term: "Barras decrecientes",
            text: "El impulso pierde fuerza aunque el precio siga avanzando. Es una alerta de agotamiento, no una señal inmediata.",
          },
        ],
      },
      {
        id: "divergencias",
        title: "Divergencias del MACD",
        intro:
          "Al igual que el RSI, el MACD puede divergir del precio. La lectura es más fiable cuando aparece en zonas relevantes y con confirmación.",
        items: [
          {
            term: "Divergencia bajista",
            text: "El precio hace un máximo más alto, pero el MACD o el histograma no lo acompañan.",
          },
          {
            term: "Divergencia alcista",
            text: "El precio hace un mínimo más bajo, pero el MACD no confirma la debilidad.",
          },
          {
            term: "Contexto",
            text: "Una divergencia en tendencia fuerte puede ser una pausa, no una reversión. Espera invalidación de estructura.",
          },
        ],
      },
      {
        id: "rangos",
        title: "Rangos laterales y cruces de baja calidad",
        intro:
          "En mercados sin dirección, el MACD cruza con frecuencia y produce señales contradictorias. El filtro principal sigue siendo la estructura.",
        items: [
          {
            term: "Histograma errático",
            text: "Cambios de signo frecuentes y pequeños indican falta de impulso sostenido.",
          },
          {
            term: "Sin desplazamiento",
            text: "Si el precio no rompe el rango, el cruce del MACD puede no tener continuidad.",
          },
          {
            term: "Filtro de tendencia",
            text: "Da más peso a los cruces alineados con la tendencia de una temporalidad superior.",
          },
        ],
      },
    ],
    exampleTitle: "Línea, señal e histograma",
    exampleCaption:
      "Ejemplo didáctico: cruce de la línea MACD con su señal y cambio del histograma. No representa una señal real.",
    example: <MacdExample />,
    scenarios: [
      {
        title: "Cruce al alza con histograma creciente",
        tone: "bullish",
        text: "La línea MACD cruza sobre la señal y las barras positivas aumentan. El impulso gana fuerza, pero la lectura se confirma mejor si el precio rompe estructura a favor.",
      },
      {
        title: "Histograma decreciente en máximos",
        tone: "neutral",
        text: "El precio sigue subiendo, pero las barras verdes se reducen. El impulso se desacelera; puede ser pausa o inicio de agotamiento, y necesita confirmación.",
      },
      {
        title: "Cruce a la baja en resistencia",
        tone: "bearish",
        text: "La línea MACD pierde la señal después de un rechazo en resistencia. La señal gana relevancia si coincide con pérdida de estructura y aumento de volumen vendedor.",
      },
    ],
    errors: [
      "Operar todos los cruces sin mirar la tendencia general.",
      "Ignorar el histograma y fijarse solo en la dirección de las líneas.",
      "Tratar todos los cruces como si tuvieran la misma calidad.",
      "Interpretar una divergencia como una reversión garantizada.",
    ],
    tips: [
      "Lee primero la estructura y después el MACD.",
      "Observa si el histograma acelera o desacelera.",
      "En rangos, reduce la importancia de los cruces.",
      "Confirma con volumen o con una ruptura de estructura.",
    ],
    summary: [
      "El MACD combina línea, señal e histograma para describir impulso.",
      "Los cruces indican cambios relativos, no certezas.",
      "El histograma aporta la lectura de fuerza y aceleración que falta en un cruce simple.",
    ],
    videos: [
      {
        id: "macd-1",
        title: "MACD explicado para trading y análisis técnico",
        channel: "XTB Latam",
        description:
          "Explicación del indicador, sus componentes y su uso como herramienta de lectura del mercado.",
        url: "https://www.youtube.com/watch?v=fs9jbn-Bgbk",
      },
      {
        id: "macd-2",
        title: "Aumenta tu precisión en trading con Ichimoku, ADX y MACD",
        channel: "FP Markets Latam",
        description:
          "Ejemplo de combinación de indicadores para buscar confluencia y filtrar señales.",
        url: "https://www.youtube.com/watch?v=xXe_RqCazk4",
      },
    ],
    quiz: [
      {
        id: "m1",
        question: "¿Qué componentes tiene el MACD (12, 26, 9)?",
        options: [
          "Solo la línea MACD",
          "Línea MACD, línea de señal e histograma",
          "RSI y medias",
          "Volumen y ATR",
        ],
        answer: 1,
        explanation:
          "El MACD se compone de la línea MACD, la línea de señal (EMA 9) y el histograma.",
      },
      {
        id: "m2",
        question: "¿Qué indica un histograma positivo?",
        options: [
          "Presión vendedora",
          "Línea MACD por encima de la línea de señal",
          "Siempre una reversión",
          "Ausencia de impulso",
        ],
        answer: 1,
        explanation:
          "Un histograma positivo significa que la línea MACD está por encima de la señal.",
      },
      {
        id: "m3",
        question: "¿Por qué observar el histograma y no solo el cruce?",
        options: [
          "Muestra la fuerza y aceleración del impulso",
          "Cambia de color por estética",
          "Solo sirve para decorar",
          "Indica el horario de la sesión",
        ],
        answer: 0,
        explanation:
          "El histograma revela si el impulso se fortalece o se debilita, algo que un cruce aislado no muestra.",
      },
    ],
  },
  {
    id: "volumen",
    title: "Volumen y volatilidad",
    shortDescription:
      "Confirmación con volumen, ATR, stops y volatilidad.",
    description:
      "El volumen confirma los movimientos. El ATR mide la volatilidad para colocar stops y objetivos con una base más realista.",
    level: "Intermedio",
    time: "20-30 min",
    minutes: 25,
    icon: volumeIcon,
    objectives: [
      "Entender qué aporta el volumen a la lectura del precio.",
      "Diferenciar una ruptura con participación de una ruptura débil.",
      "Usar el ATR para dimensionar stops y objetivos.",
      "Reconocer compresión y expansión de volatilidad.",
      "Evitar stops arbitrarios y tamaños de posición improvisados.",
    ],
    sections: [
      {
        id: "volumen",
        title: "Qué aporta el volumen",
        intro:
          "El volumen representa la cantidad negociada en un período. No indica dirección por sí solo, pero ayuda a valorar la participación detrás de un movimiento.",
        items: [
          {
            term: "Confirmación",
            text: "Un movimiento con volumen creciente suele tener más participación que uno con volumen bajo.",
          },
          {
            term: "Rupturas",
            text: "Una ruptura acompañada de volumen es más creíble que una ruptura sin participación.",
          },
          {
            term: "Reversiones",
            text: "Un rechazo con volumen alto puede indicar mayor convicción que el mismo rechazo con volumen bajo.",
          },
          {
            term: "Agotamiento",
            text: "Subidas con volumen decreciente pueden señalar pérdida de impulso, aunque el precio siga avanzando.",
          },
        ],
      },
      {
        id: "rupturas",
        title: "Rupturas y falsos rompimientos",
        intro:
          "El volumen no garantiza que una ruptura funcione, pero la falta de volumen es una advertencia de que el movimiento puede no tener respaldo.",
        items: [
          {
            term: "Ruptura fuerte",
            text: "Volumen por encima de la media, cierre fuera del rango y continuación posterior.",
          },
          {
            term: "Ruptura débil",
            text: "Precio fuera del rango, pero volumen bajo. Mayor riesgo de falso rompimiento.",
          },
          {
            term: "Retest",
            text: "El regreso al nivel roto con volumen decreciente puede ser una señal de validación si el precio lo respeta.",
          },
        ],
      },
      {
        id: "atr",
        title: "ATR: volatilidad sin dirección",
        intro:
          "El Average True Range mide la amplitud media del movimiento en un período. No dice si el precio subirá o bajará: dice cuánto se mueve.",
        items: [
          {
            term: "ATR alto",
            text: "Mercado volátil. Los stops y objetivos demasiado ajustados tienen más probabilidad de ser barridos.",
          },
          {
            term: "ATR bajo",
            text: "Mercado comprimido. Puede preceder una expansión, pero también puede prolongar la pausa.",
          },
          {
            term: "Uso práctico",
            text: "Colocar el stop fuera del rango reciente y dimensionar la posición según la distancia de riesgo.",
          },
        ],
        note:
          "El ATR es una referencia, no una regla fija. La estructura y la invalidación de la tesis siguen siendo prioritarias.",
      },
      {
        id: "stops",
        title: "Stops, objetivos y tamaño de posición",
        intro:
          "La volatilidad afecta directamente al tamaño de la operación. Si el stop es más amplio, la posición debe ser más pequeña para mantener el mismo riesgo monetario.",
        items: [
          {
            term: "Distancia de stop",
            text: "Debe ubicarse donde la tesis se invalida, no en un porcentaje arbitrario.",
          },
          {
            term: "Objetivo",
            text: "Debe tener una referencia lógica: zona de liquidez, soporte/resistencia previa o proyección de volatilidad.",
          },
          {
            term: "Tamaño",
            text: "Riesgo monetario dividido por la distancia entre entrada y stop. Si la distancia aumenta, el tamaño disminuye.",
          },
        ],
      },
      {
        id: "compresion",
        title: "Compresión y expansión",
        intro:
          "Los períodos de baja volatilidad suelen alternarse con expansiones. La compresión no indica por sí sola la dirección de la salida.",
        items: [
          {
            term: "Compresión",
            text: "Rango estrecho y ATR bajo. El mercado acumula energía, pero puede romper en cualquier dirección.",
          },
          {
            term: "Expansión",
            text: "Aumento de rango y volumen. La dirección se define con la ruptura y la continuación, no con la anticipación.",
          },
          {
            term: "Riesgo de barrido",
            text: "En compresión, los stops ajustados pueden ser barridos antes del movimiento principal.",
          },
        ],
      },
    ],
    exampleTitle: "Volumen que confirma y volumen que no",
    exampleCaption:
      "Ejemplo didáctico: la ruptura con volumen alto tiene más participación que el impulso posterior con volumen bajo. No es un caso real.",
    example: <VolumeExample />,
    scenarios: [
      {
        title: "Ruptura con volumen creciente",
        tone: "bullish",
        text: "El precio rompe un rango y el volumen supera la media. La participación respalda el movimiento, aunque todavía se necesita confirmación de cierre y continuación.",
      },
      {
        title: "Impulso con volumen decreciente",
        tone: "neutral",
        text: "El precio sube, pero cada avance tiene menos participación. El movimiento puede continuar, aunque la falta de volumen obliga a vigilar el agotamiento.",
      },
      {
        title: "Stop ajustado en ATR alto",
        tone: "bearish",
        text: "Un stop muy cercano en un mercado volátil tiene más probabilidad de ser barrido por ruido. La solución no es ampliar el stop sin control, sino reducir el tamaño de posición.",
      },
    ],
    errors: [
      "Entrar en una ruptura sin confirmar volumen.",
      "Usar stops fijos sin considerar la volatilidad del activo.",
      "Ignorar la compresión del ATR antes de una expansión.",
      "Aumentar el tamaño de posición para compensar un stop más amplio.",
    ],
    tips: [
      "Compara el volumen con su media reciente, no con una cifra absoluta.",
      "Usa el ATR para adaptar el stop, no para predecir dirección.",
      "En compresión, espera la ruptura antes de asumir un escenario.",
      "Mantén constante el riesgo monetario aunque cambie la volatilidad.",
    ],
    summary: [
      "El volumen mide participación y ayuda a validar movimientos.",
      "El ATR mide amplitud, no dirección.",
      "La volatilidad condiciona el stop y el tamaño de posición; no debe ignorarse.",
    ],
    videos: [
      {
        id: "vol-1",
        title: "Volumen en trading: la guía definitiva para dejar de operar a ciegas",
        channel: "Fernando Arias - Psicología y Trading",
        description:
          "Lectura del volumen, participación y su relación con la acción del precio.",
        url: "https://www.youtube.com/watch?v=BVL_xz1CoM0",
      },
      {
        id: "vol-2",
        title: "Qué es la volatilidad en trading y cómo medirla con Bandas de Bollinger y ATR",
        channel: "FP Markets Latam",
        description:
          "Explicación de volatilidad, desviación y uso del ATR como referencia de amplitud.",
        url: "https://www.youtube.com/watch?v=p0D2bN0zCvI",
      },
    ],
    quiz: [
      {
        id: "v1",
        question: "¿Por qué es importante el volumen en una ruptura?",
        options: [
          "No importa",
          "Confirma participación y reduce el riesgo de falso rompimiento",
          "Solo indica el horario",
          "Cambia el valor del RSI",
        ],
        answer: 1,
        explanation:
          "Un volumen alto en la ruptura sugiere mayor participación y convicción.",
      },
      {
        id: "v2",
        question: "¿Qué mide el ATR?",
        options: [
          "La dirección del mercado",
          "La volatilidad o amplitud promedio",
          "La sobrecompra y sobreventa",
          "La tendencia exacta",
        ],
        answer: 1,
        explanation: "El ATR mide el rango verdadero promedio, no la dirección.",
      },
      {
        id: "v3",
        question: "Un ATR bajo puede indicar...",
        options: [
          "Un mercado muy volátil",
          "Compresión que puede preceder una expansión",
          "Una tendencia imposible",
          "Un rango lateral eterno garantizado",
        ],
        answer: 1,
        explanation:
          "Tras una compresión con ATR bajo suele aparecer una expansión, aunque la dirección no está garantizada.",
      },
    ],
  },
  {
    id: "analisis",
    title: "Análisis inteligente de mercado",
    shortDescription:
      "Confluencia, escenarios condicionados, riesgos e invalidación.",
    description:
      "Combina estructura, tendencia, impulso y volatilidad para construir un análisis probabilístico con confluencia e invalidación.",
    level: "Intermedio-Avanzado",
    time: "30-40 min",
    minutes: 35,
    icon: analysisIcon,
    objectives: [
      "Adoptar un enfoque probabilístico en lugar de predictivo.",
      "Combinar estructura, tendencia, impulso y volatilidad.",
      "Leer el análisis de CryptoScope por capas.",
      "Definir qué invalida una tesis antes de operar.",
      "Trabajar con escenarios condicionados y riesgos explícitos.",
    ],
    sections: [
      {
        id: "probabilistico",
        title: "Análisis probabilístico, no determinista",
        intro:
          "Un buen análisis no consiste en adivinar el siguiente movimiento. Consiste en construir escenarios ponderados y saber qué evidencia los invalidaría.",
        items: [
          {
            term: "Escenario base",
            text: "El resultado más probable según la evidencia actual. No es una garantía.",
          },
          {
            term: "Escenario alternativo",
            text: "La dirección contraria o una consolidación. Debe tener sus propias condiciones.",
          },
          {
            term: "Invalidación",
            text: "El nivel o evento que demuestra que la tesis inicial dejó de ser válida.",
          },
        ],
      },
      {
        id: "confluencia",
        title: "Construir confluencia",
        intro:
          "La confluencia aparece cuando varias lecturas independientes apuntan en la misma dirección. No se trata de acumular indicadores, sino de evitar contradicciones.",
        items: [
          {
            term: "Estructura",
            text: "Máximos y mínimos, zonas relevantes, rupturas y cambios de carácter.",
          },
          {
            term: "Tendencia",
            text: "Precio y pendiente de EMA 20/50/200 en la temporalidad de referencia.",
          },
          {
            term: "Impulso",
            text: "RSI, MACD e histograma para valorar fuerza y aceleración.",
          },
          {
            term: "Volatilidad y volumen",
            text: "ATR y participación para dimensionar riesgo y validar movimientos.",
          },
          {
            term: "Contexto",
            text: "Temporalidad, niveles clave y sesgo general del mercado.",
          },
        ],
        note:
          "Si dos lecturas importantes se contradicen, la calidad del escenario baja. La respuesta puede ser esperar, no forzar una entrada.",
      },
      {
        id: "lectura-cryptoscope",
        title: "Cómo leer el análisis de CryptoScope",
        intro:
          "El panel de análisis del dashboard organiza la información para que puedas revisar la tesis sin perder de vista el riesgo.",
        items: [
          {
            term: "Resumen",
            text: "Sesgo general y estado del mercado en una lectura rápida.",
          },
          {
            term: "Observaciones",
            text: "Hallazgos por indicador y estructura. Sirven para comprobar la calidad de la confluencia.",
          },
          {
            term: "Riesgos",
            text: "Señales contradictorias, volatilidad alta o zonas conflictivas.",
          },
          {
            term: "Escenario técnico",
            text: "Escenario condicionado con mayor probabilidad, nunca una promesa de resultado.",
          },
        ],
      },
      {
        id: "invalidacion",
        title: "Invalidación y gestión de escenarios",
        intro:
          "Antes de pensar en el beneficio, define qué tendría que ocurrir para demostrar que estás equivocado.",
        items: [
          {
            term: "Nivel de invalidación",
            text: "Precio o estructura que rompe la lógica de la tesis. Debe definirse antes de entrar.",
          },
          {
            term: "Condición de activación",
            text: "Qué confirmación falta para que el escenario pase de probable a operable.",
          },
          {
            term: "Plan alternativo",
            text: "Qué harás si el escenario base falla: esperar, cambiar de sesgo o no operar.",
          },
        ],
      },
      {
        id: "riesgo-contexto",
        title: "Cuando el contexto manda",
        intro:
          "Un indicador puede dar una señal, pero la estructura dominante o un evento de volatilidad pueden hacer que esa señal no sea operable.",
        items: [
          {
            term: "Tendencia fuerte",
            text: "Las señales contrarias tienen menos peso y suelen resolverse como pausas.",
          },
          {
            term: "Rango",
            text: "Los extremos del rango y la falta de continuación condicionan toda la lectura.",
          },
          {
            term: "Volatilidad extrema",
            text: "El ruido aumenta y los stops ajustados se vuelven frágiles. La prioridad es preservar capital.",
          },
        ],
      },
    ],
    exampleTitle: "Lectura por capas y confluencia",
    exampleCaption:
      "Ejemplo didáctico de cómo se combinan cinco factores. Los estados mostrados son ilustrativos y no señales reales del mercado.",
    example: <ConfluenceExample />,
    scenarios: [
      {
        title: "Confluencia alcista incompleta",
        tone: "neutral",
        text: "Estructura, tendencia e impulso apuntan al alza, pero el volumen no confirma. El escenario es probable, aunque no está completo: conviene esperar confirmación.",
      },
      {
        title: "Confluencia bajista en resistencia",
        tone: "bearish",
        text: "El precio rechaza una resistencia, pierde estructura y el impulso se debilita. La confluencia refuerza el escenario bajista, pero el stop debe invalidar la idea.",
      },
      {
        title: "Señales contradictorias",
        tone: "neutral",
        text: "La tendencia es alcista, pero el impulso cae y el volumen no acompaña. La calidad del análisis baja; en muchos casos la mejor decisión es no operar.",
      },
    ],
    errors: [
      "Buscar certeza absoluta en lugar de escenarios ponderados.",
      "Acumular indicadores sin comprobar si dicen lo mismo.",
      "Ignorar la estructura dominante por una señal aislada.",
      "Entrar sin definir la invalidación de la tesis.",
    ],
    tips: [
      "Escribe la tesis en una frase y define qué la invalidaría.",
      "Prioriza la confluencia sobre la cantidad de indicadores.",
      "Acepta que no operar también es una decisión válida.",
      "Revisa el escenario después del cierre de la temporalidad que estás usando.",
    ],
    summary: [
      "El análisis técnico profesional trabaja con probabilidades y escenarios, no con certezas.",
      "La confluencia reduce contradicciones y mejora la calidad de la decisión.",
      "Toda tesis necesita una invalidación clara y un plan para el caso contrario.",
    ],
    videos: [
      {
        id: "analisis-1",
        title: "Cómo identificar tu bias: estructura en el precio",
        channel: "Fede Esses",
        description:
          "Lectura de estructura y sesgo para ordenar el análisis antes de buscar entradas.",
        url: "https://www.youtube.com/watch?v=c9CdqBoB5pQ",
      },
      {
        id: "analisis-2",
        title: "La guía definitiva para entender la estructura del mercado con acción de precio",
        channel: "Soy Mary Inversionista",
        description:
          "Conceptos de estructura y acción del precio aplicados a la lectura del mercado.",
        url: "https://www.youtube.com/watch?v=bOTtmOnxp7Y",
      },
    ],
    quiz: [
      {
        id: "a1",
        question: "¿Por qué combinar varios factores?",
        options: [
          "Para complicar el gráfico",
          "Para buscar confluencia y filtrar señales falsas",
          "Porque siempre dan la misma señal",
          "No es necesario",
        ],
        answer: 1,
        explanation:
          "La confluencia aumenta la calidad del escenario y reduce falsos positivos.",
      },
      {
        id: "a2",
        question: "¿Qué significa un escenario condicionado?",
        options: [
          "Una garantía de beneficio",
          "El escenario más probable dado el contexto, sujeto a invalidación",
          "Una estrategia solo para expertos",
          "Un escenario sin riesgo",
        ],
        answer: 1,
        explanation:
          "Es probabilístico, no determinista, y debe tener condiciones de invalidación.",
      },
      {
        id: "a3",
        question: "¿Cuándo conviene restar peso a una señal de indicador?",
        options: [
          "Nunca",
          "Cuando contradice la estructura dominante o el contexto de riesgo",
          "Siempre que quieras entrar",
          "Solo los fines de semana",
        ],
        answer: 1,
        explanation:
          "La estructura y la tendencia dominante suelen tener más peso que una señal aislada.",
      },
    ],
  },
  {
    id: "tactico",
    title: "Plan táctico y gestión del riesgo",
    shortDescription:
      "RR, position sizing, disciplina y gestión emocional.",
    description:
      "Cómo crear un plan con entrada, stop, take profit y gestión de riesgo. Relación riesgo/beneficio, sizing y psicología para operar con disciplina.",
    level: "Intermedio-Avanzado",
    time: "30-40 min",
    minutes: 35,
    icon: riskIcon,
    objectives: [
      "Construir un plan con entrada, stop y take profit.",
      "Calcular el riesgo por operación y el tamaño de posición.",
      "Entender la relación riesgo/beneficio y su impacto a largo plazo.",
      "Definir reglas de invalidación y no promediar pérdidas.",
      "Incorporar disciplina, registro y gestión emocional.",
    ],
    sections: [
      {
        id: "elementos",
        title: "Elementos de un plan",
        intro:
          "Un plan táctico convierte una idea en una operación con condiciones medibles. Si falta una pieza, la decisión queda incompleta.",
        items: [
          {
            term: "Zona de entrada",
            text: "Una zona válida con confluencia, no un precio exacto perseguido por impulso.",
          },
          {
            term: "Stop Loss",
            text: "Nivel donde la tesis se invalida. Debe definirse antes de entrar, no después.",
          },
          {
            term: "Take Profit",
            text: "Objetivo lógico basado en zonas de liquidez, soportes/resistencias o proyección de volatilidad.",
          },
          {
            term: "Riesgo/beneficio",
            text: "Relación entre lo que arriesgas y lo que esperas ganar. Un RR 1:2 significa arriesgar 1 para buscar 2.",
          },
          {
            term: "Tamaño de posición",
            text: "Cantidad calculada a partir del riesgo monetario y la distancia del stop.",
          },
        ],
      },
      {
        id: "riesgo-operacion",
        title: "Riesgo por operación",
        intro:
          "El objetivo no es acertar todas las operaciones, sino preservar el capital para que el edge pueda expresarse a lo largo del tiempo.",
        items: [
          {
            term: "Riesgo conservador",
            text: "Entre 0,5% y 1% del capital por operación es una referencia habitual para empezar.",
          },
          {
            term: "Límite",
            text: "Arriesgar 5% o 10% por operación expone la cuenta a rachas de pérdidas difíciles de recuperar.",
          },
          {
            term: "Riesgo total",
            text: "Varias operaciones abiertas pueden sumar riesgo correlacionado. El control debe considerar el conjunto.",
          },
        ],
      },
      {
        id: "sizing",
        title: "Position sizing con un ejemplo",
        intro:
          "El tamaño de posición depende de la distancia al stop. No se elige por intuición ni por el apalancamiento disponible.",
        items: [
          {
            term: "Fórmula",
            text: "Tamaño = riesgo monetario ÷ distancia entre entrada y stop.",
          },
          {
            term: "Ejemplo",
            text: "Capital de $1.000 y riesgo del 1% = $10. Si el stop está a 2% de la entrada, el tamaño de posición es $10 ÷ 0,02 = $500.",
          },
          {
            term: "Lectura",
            text: "Si el stop se amplía, la posición debe reducirse para mantener el mismo riesgo en dólares.",
          },
        ],
        note:
          "El ejemplo es aritmético y no incluye comisiones, funding ni deslizamiento. Debe adaptarse al activo y al bróker.",
      },
      {
        id: "rr",
        title: "Relación riesgo/beneficio y esperanza",
        intro:
          "Un RR positivo no garantiza ganar, pero mejora la esperanza matemática cuando la estrategia tiene una ventaja real.",
        items: [
          {
            term: "RR bajo",
            text: "Con RR 1:1 necesitas una tasa de acierto alta para compensar pérdidas y costes.",
          },
          {
            term: "RR alto",
            text: "Con RR 1:2 puedes ser rentable con una tasa de acierto menor, aunque los objetivos lejanos también pueden reducir la probabilidad de alcanzarlos.",
          },
          {
            term: "Realismo",
            text: "No fuerces objetivos enormes para mejorar el RR teórico. El objetivo debe ser alcanzable según la estructura y la volatilidad.",
          },
        ],
      },
      {
        id: "psicologia",
        title: "Disciplina, registro y emociones",
        intro:
          "La gestión del riesgo también es gestión de decisiones. El plan debe protegerte de ti mismo cuando el mercado se mueve rápido.",
        items: [
          {
            term: "No promediar pérdidas",
            text: "Añadir a una operación perdedora aumenta el riesgo y suele responder a la esperanza de recuperar, no al análisis.",
          },
          {
            term: "Aceptar la pérdida",
            text: "La pérdida planificada es un coste de hacer negocios. Lo que no se puede aceptar es una pérdida sin control.",
          },
          {
            term: "Diario",
            text: "Registra entrada, stop, objetivo, RR, resultado y lecciones. Sin datos no puedes evaluar tu proceso.",
          },
          {
            term: "Checklist",
            text: "Antes de entrar: contexto, confluencia, invalidación, tamaño y riesgo total. Si falta algo, no hay operación.",
          },
        ],
      },
    ],
    exampleTitle: "Entrada, Stop Loss y Take Profit",
    exampleCaption:
      "Ejemplo didáctico de distribución del riesgo y del objetivo. No es una operación real ni una recomendación.",
    example: <RiskExample />,
    scenarios: [
      {
        title: "Plan alcista con RR 1:2",
        tone: "bullish",
        text: "Entrada en una zona de confluencia, stop bajo la invalidación estructural y objetivo en la siguiente zona de liquidez. El tamaño se ajusta para arriesgar solo el porcentaje definido.",
      },
      {
        title: "Stop demasiado ajustado",
        tone: "neutral",
        text: "El stop está dentro del ruido normal del activo. La solución no es alejarlo sin lógica, sino reducir el tamaño o esperar una entrada con mejor ubicación.",
      },
      {
        title: "Riesgo excesivo por operación",
        tone: "bearish",
        text: "Arriesgar una parte grande de la cuenta convierte una racha normal de pérdidas en un problema de supervivencia. El riesgo debe permitir seguir operando con criterio.",
      },
    ],
    errors: [
      "Arriesgar 5% o 10% por operación.",
      "Colocar el stop demasiado cerca o sin lógica estructural.",
      "Operar sin RR definido o con un RR menor que 1.",
      "Aumentar el tamaño para recuperar pérdidas impulsivamente.",
      "Ignorar comisiones, funding y deslizamiento en el cálculo.",
    ],
    tips: [
      "Define el stop antes de calcular el tamaño.",
      "Mantén el riesgo monetario constante entre operaciones.",
      "Registra el plan y compáralo con el resultado, no solo con la emoción.",
      "Si no puedes definir la invalidación, no tienes una operación.",
    ],
    summary: [
      "Un plan completo incluye entrada, stop, objetivo, RR y tamaño.",
      "El riesgo por operación debe ser limitado y el tamaño debe ajustarse al stop.",
      "La disciplina y el registro convierten la gestión de riesgo en un proceso repetible.",
    ],
    videos: [
      {
        id: "riesgo-1",
        title: "Esta regla de trading evita perder tu dinero",
        channel: "Lobo_SRF",
        description:
          "Cálculo del riesgo por operación, relación riesgo/beneficio y tamaño de posición con un ejemplo práctico.",
        url: "https://www.youtube.com/watch?v=dh1fPU9L8PM",
      },
      {
        id: "riesgo-2",
        title: "Gestión eficaz del riesgo en el trading",
        channel: "FP Markets Latam",
        description:
          "Buenas prácticas de gestión de riesgo y protección del capital en trading.",
        url: "https://www.youtube.com/watch?v=D4ZEPqzG30w",
      },
    ],
    quiz: [
      {
        id: "t1",
        question: "¿Cuánto riesgo es razonable por operación para principiantes?",
        options: [
          "5-10% del capital",
          "0,5% - 1% del capital",
          "50% del capital",
          "Todo el capital disponible",
        ],
        answer: 1,
        explanation:
          "Un riesgo pequeño por operación permite sobrevivir a rachas perdedoras.",
      },
      {
        id: "t2",
        question: "¿Qué significa una relación RR 1:2?",
        options: [
          "Arriesgas 2 para ganar 1",
          "Arriesgas 1 para buscar ganar 2",
          "No hay relación",
          "Solo aplica en forex",
        ],
        answer: 1,
        explanation:
          "Por cada unidad arriesgada, el objetivo busca dos unidades de beneficio.",
      },
      {
        id: "t3",
        question: "¿Dónde debe colocarse el Stop Loss?",
        options: [
          "En un número redondo arbitrario",
          "Donde la tesis se invalida, fuera de la estructura",
          "Siempre a 1%",
          "No es necesario",
        ],
        answer: 1,
        explanation:
          "El stop debe invalidar la idea de la operación, no responder a una cifra arbitraria.",
      },
    ],
  },
];

export const academyStats = {
  moduleCount: modules.length,
  totalMinutes: modules.reduce((total, module) => total + module.minutes, 0),
  videoCount: modules.reduce((total, module) => total + module.videos.length, 0),
  quizCount: modules.reduce((total, module) => total + module.quiz.length, 0),
};
