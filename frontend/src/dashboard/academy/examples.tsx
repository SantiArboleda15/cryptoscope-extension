export function HeroChart() {
  return (
    <svg
      className="csa-hero-chart"
      viewBox="0 0 520 340"
      role="img"
      aria-label="Ilustración conceptual de un gráfico de velas con medias móviles y volumen"
    >
      <defs>
        <linearGradient id="csa-hero-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff303b" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#ff303b" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="csa-hero-bull" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3ee383" />
          <stop offset="100%" stopColor="#1fae5b" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="520" height="340" rx="18" fill="#0b0b0e" />
      <path d="M0 250 C90 230 150 260 220 210 C290 160 350 190 420 120 C460 80 490 70 520 45 V340 H0 Z" fill="url(#csa-hero-fade)" />

      {[60, 110, 160, 210, 260].map((y) => (
        <line key={y} x1="24" y1={y} x2="496" y2={y} stroke="#ffffff" strokeOpacity="0.05" strokeDasharray="4 8" />
      ))}

      <polyline
        points="30,235 78,205 126,218 174,172 222,186 270,140 318,152 366,108 414,120 462,78 496,62"
        fill="none"
        stroke="#2bd576"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polyline
        points="30,250 78,232 126,236 174,205 222,212 270,178 318,184 366,148 414,154 462,118 496,104"
        fill="none"
        stroke="#ff303b"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polyline
        points="30,268 78,260 126,258 174,240 222,238 270,218 318,216 366,188 414,186 462,158 496,150"
        fill="none"
        stroke="#f7f7f8"
        strokeOpacity="0.42"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {[
        { x: 52, o: 218, c: 198, h: 188, l: 228, up: true },
        { x: 92, o: 198, c: 210, h: 190, l: 220, up: false },
        { x: 132, o: 210, c: 182, h: 172, l: 220, up: true },
        { x: 172, o: 182, c: 170, h: 158, l: 192, up: true },
        { x: 212, o: 170, c: 184, h: 162, l: 194, up: false },
        { x: 252, o: 184, c: 152, h: 140, l: 192, up: true },
        { x: 292, o: 152, c: 160, h: 142, l: 172, up: false },
        { x: 332, o: 160, c: 126, h: 112, l: 168, up: true },
        { x: 372, o: 126, c: 138, h: 116, l: 150, up: false },
        { x: 412, o: 138, c: 104, h: 90, l: 146, up: true },
        { x: 452, o: 104, c: 88, h: 72, l: 112, up: true },
      ].map((candle) => {
        const top = Math.min(candle.o, candle.c);
        const height = Math.max(4, Math.abs(candle.c - candle.o));
        return (
          <g key={candle.x}>
            <line x1={candle.x} y1={candle.h} x2={candle.x} y2={candle.l} stroke={candle.up ? "#2bd576" : "#ff303b"} strokeWidth="1.5" />
            <rect
              x={candle.x - 6}
              y={top}
              width="12"
              height={height}
              rx="2"
              fill={candle.up ? "url(#csa-hero-bull)" : "#ff303b"}
              opacity={candle.up ? 1 : 0.85}
            />
          </g>
        );
      })}

      {[40, 68, 52, 46, 74, 58, 88, 66, 96, 82, 104].map((height, index) => (
        <rect
          key={index}
          x={44 + index * 40}
          y={318 - height}
          width="16"
          height={height}
          rx="3"
          fill={index === 9 ? "#ff303b" : "#ffffff"}
          opacity={index === 9 ? 0.65 : 0.14}
        />
      ))}
    </svg>
  );
}

export function CandlestickExample() {
  return (
    <div className="csa-example">
      <svg viewBox="0 0 680 310" className="csa-example__svg" role="img" aria-labelledby="csa-candle-title">
        <title id="csa-candle-title">Anatomía de velas japonesas alcista, bajista y doji</title>
        <rect x="0" y="0" width="680" height="310" rx="14" fill="#0b0b0e" />
        {[60, 120, 180, 240].map((y) => (
          <line key={y} x1="20" y1={y} x2="660" y2={y} stroke="#ffffff" strokeOpacity="0.05" strokeDasharray="4 8" />
        ))}

        <line x1="112" y1="42" x2="112" y2="252" stroke="#2bd576" strokeWidth="2" />
        <rect x="96" y="92" width="32" height="118" rx="3" fill="#2bd576" />
        <line x1="94" y1="42" x2="132" y2="42" stroke="#2bd576" strokeOpacity="0.3" strokeDasharray="3 4" />
        <line x1="94" y1="92" x2="132" y2="92" stroke="#2bd576" strokeOpacity="0.3" strokeDasharray="3 4" />
        <line x1="94" y1="210" x2="132" y2="210" stroke="#2bd576" strokeOpacity="0.3" strokeDasharray="3 4" />
        <line x1="94" y1="252" x2="132" y2="252" stroke="#2bd576" strokeOpacity="0.3" strokeDasharray="3 4" />
        <text x="150" y="46" className="csa-svg-label">Máximo</text>
        <text x="150" y="96" className="csa-svg-label">Cierre</text>
        <text x="150" y="214" className="csa-svg-label">Apertura</text>
        <text x="150" y="256" className="csa-svg-label">Mínimo</text>
        <text x="112" y="292" className="csa-svg-caption csa-svg-caption--bull" textAnchor="middle">Alcista</text>

        <line x1="352" y1="54" x2="352" y2="246" stroke="#ff303b" strokeWidth="2" />
        <rect x="336" y="84" width="32" height="116" rx="3" fill="#ff303b" />
        <text x="352" y="292" className="csa-svg-caption csa-svg-caption--bear" textAnchor="middle">Bajista</text>

        <line x1="572" y1="64" x2="572" y2="248" stroke="#9a9aa3" strokeWidth="2" />
        <rect x="566" y="154" width="12" height="5" rx="2" fill="#f7f7f8" />
        <text x="572" y="292" className="csa-svg-caption" textAnchor="middle">Doji</text>

        <text x="20" y="28" className="csa-svg-kicker">ANATOMÍA · EJEMPLO ILUSTRATIVO</text>
      </svg>
      <p className="csa-example__hint">La vela describe lo que ocurrió en un período: no anticipa por sí sola el siguiente movimiento.</p>
    </div>
  );
}

export function EmaExample() {
  return (
    <div className="csa-example">
      <svg viewBox="0 0 680 310" className="csa-example__svg" role="img" aria-labelledby="csa-ema-title">
        <title id="csa-ema-title">Ejemplo ilustrativo de precio con EMA 20, EMA 50 y EMA 200</title>
        <rect x="0" y="0" width="680" height="310" rx="14" fill="#0b0b0e" />
        {[60, 120, 180, 240].map((y) => (
          <line key={y} x1="20" y1={y} x2="660" y2={y} stroke="#ffffff" strokeOpacity="0.05" strokeDasharray="4 8" />
        ))}

        <polyline
          points="30,238 90,222 150,228 210,198 270,206 330,170 390,178 450,134 510,142 570,102 650,84"
          fill="none"
          stroke="#2bd576"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points="30,252 90,240 150,236 210,218 270,214 330,190 390,188 450,164 510,160 570,136 650,124"
          fill="none"
          stroke="#ff303b"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points="30,260 90,252 150,250 210,238 270,234 330,220 390,216 450,198 510,194 570,176 650,166"
          fill="none"
          stroke="#f7f7f8"
          strokeOpacity="0.7"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points="30,274 90,270 150,268 210,260 270,258 330,248 390,246 450,234 510,232 570,220 650,214"
          fill="none"
          stroke="#9a9aa3"
          strokeOpacity="0.72"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <circle cx="330" cy="205" r="6" fill="#ff303b" />
        <line x1="330" y1="198" x2="330" y2="148" stroke="#ff303b" strokeOpacity="0.45" strokeDasharray="3 4" />
        <text x="342" y="140" className="csa-svg-label csa-svg-label--accent">Cruce EMA 20 / 50</text>
        <text x="430" y="118" className="csa-svg-label">Precio sobre EMA 200</text>
        <text x="20" y="28" className="csa-svg-kicker">TENDENCIA · EJEMPLO ILUSTRATIVO</text>
      </svg>
      <div className="csa-legend">
        <span><i className="csa-swatch csa-swatch--red" /> EMA 20</span>
        <span><i className="csa-swatch csa-swatch--white" /> EMA 50</span>
        <span><i className="csa-swatch csa-swatch--muted" /> EMA 200</span>
        <span><i className="csa-swatch csa-swatch--green" /> Precio</span>
      </div>
    </div>
  );
}

export function RsiExample() {
  return (
    <div className="csa-example">
      <svg viewBox="0 0 680 280" className="csa-example__svg" role="img" aria-labelledby="csa-rsi-title">
        <title id="csa-rsi-title">Ejemplo ilustrativo de RSI con zonas de sobrecompra, sobreventa y divergencia</title>
        <rect x="0" y="0" width="680" height="280" rx="14" fill="#0b0b0e" />
        <rect x="20" y="38" width="640" height="58" rx="8" fill="#ff303b" fillOpacity="0.07" />
        <rect x="20" y="172" width="640" height="58" rx="8" fill="#2bd576" fillOpacity="0.07" />
        <line x1="20" y1="96" x2="660" y2="96" stroke="#ff303b" strokeOpacity="0.45" strokeDasharray="5 5" />
        <line x1="20" y1="134" x2="660" y2="134" stroke="#ffffff" strokeOpacity="0.16" strokeDasharray="4 6" />
        <line x1="20" y1="172" x2="660" y2="172" stroke="#2bd576" strokeOpacity="0.45" strokeDasharray="5 5" />
        <text x="30" y="90" className="csa-svg-label csa-svg-label--bear">70 · Sobrecompra</text>
        <text x="30" y="128" className="csa-svg-label">50 · Zona media</text>
        <text x="30" y="166" className="csa-svg-label csa-svg-label--bull">30 · Sobreventa</text>

        <polyline
          points="30,134 80,118 130,74 180,108 230,86 280,150 330,128 380,96 430,112 480,170 530,142 580,154 650,120"
          fill="none"
          stroke="#f7f7f8"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="130" cy="74" r="4.5" fill="#ff303b" />
        <circle cx="380" cy="96" r="4.5" fill="#ff303b" />
        <line x1="130" y1="74" x2="380" y2="96" stroke="#ff303b" strokeOpacity="0.55" strokeDasharray="4 4" />
        <text x="238" y="64" className="csa-svg-label csa-svg-label--accent">Divergencia bajista</text>
        <text x="20" y="26" className="csa-svg-kicker">MOMENTO · EJEMPLO ILUSTRATIVO</text>
      </svg>
      <p className="csa-example__hint">El precio marca un máximo más alto, pero el RSI no lo confirma. Es una pista de debilidad, no una orden de venta.</p>
    </div>
  );
}

export function MacdExample() {
  const bars = [
    { x: 40, value: -12 }, { x: 60, value: -20 }, { x: 80, value: -14 }, { x: 100, value: -6 },
    { x: 120, value: 4 }, { x: 140, value: 14 }, { x: 160, value: 24 }, { x: 180, value: 32 },
    { x: 200, value: 36 }, { x: 220, value: 30 }, { x: 240, value: 22 }, { x: 260, value: 12 },
    { x: 280, value: 2 }, { x: 300, value: -8 }, { x: 320, value: -18 }, { x: 340, value: -26 },
    { x: 360, value: -30 }, { x: 380, value: -24 }, { x: 400, value: -16 }, { x: 420, value: -8 },
    { x: 440, value: 2 }, { x: 460, value: 12 }, { x: 480, value: 22 }, { x: 500, value: 30 },
    { x: 520, value: 26 }, { x: 540, value: 18 }, { x: 560, value: 10 }, { x: 580, value: 2 },
    { x: 600, value: -8 }, { x: 620, value: -16 },
  ];

  return (
    <div className="csa-example">
      <svg viewBox="0 0 680 280" className="csa-example__svg" role="img" aria-labelledby="csa-macd-title">
        <title id="csa-macd-title">Ejemplo ilustrativo de MACD con línea, señal e histograma</title>
        <rect x="0" y="0" width="680" height="280" rx="14" fill="#0b0b0e" />
        <line x1="20" y1="140" x2="660" y2="140" stroke="#ffffff" strokeOpacity="0.25" />
        <text x="20" y="132" className="csa-svg-label">0</text>

        {bars.map((bar) => {
          const height = Math.abs(bar.value) * 1.7;
          const y = bar.value >= 0 ? 140 - height : 140;
          return (
            <rect
              key={bar.x}
              x={bar.x - 4}
              y={y}
              width="8"
              height={height}
              rx="2"
              fill={bar.value >= 0 ? "#2bd576" : "#ff303b"}
              opacity="0.55"
            />
          );
        })}

        <polyline
          points="30,160 80,170 130,142 180,108 230,84 280,88 330,128 380,170 430,176 480,142 530,112 580,104 650,128"
          fill="none"
          stroke="#f7f7f8"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points="30,168 80,174 130,158 180,136 230,112 280,100 330,112 380,140 430,160 480,160 530,138 580,120 650,112"
          fill="none"
          stroke="#ff303b"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="270" cy="99" r="5" fill="#ff303b" />
        <text x="286" y="84" className="csa-svg-label csa-svg-label--accent">Cruce al alza</text>
        <text x="430" y="206" className="csa-svg-label csa-svg-label--bear">Histograma negativo</text>
        <text x="168" y="62" className="csa-svg-label csa-svg-label--bull">Histograma positivo</text>
        <text x="20" y="26" className="csa-svg-kicker">IMPULSO · EJEMPLO ILUSTRATIVO</text>
      </svg>
      <div className="csa-legend">
        <span><i className="csa-swatch csa-swatch--white" /> Línea MACD</span>
        <span><i className="csa-swatch csa-swatch--red" /> Línea de señal</span>
        <span><i className="csa-swatch csa-swatch--green" /> Histograma positivo</span>
        <span><i className="csa-swatch csa-swatch--bear" /> Histograma negativo</span>
      </div>
    </div>
  );
}

export function VolumeExample() {
  const candles = [
    { x: 55, o: 148, c: 132, h: 122, l: 154, up: true },
    { x: 105, o: 132, c: 140, h: 124, l: 148, up: false },
    { x: 155, o: 140, c: 118, h: 108, l: 146, up: true },
    { x: 205, o: 118, c: 126, h: 112, l: 134, up: false },
    { x: 255, o: 126, c: 104, h: 96, l: 132, up: true },
    { x: 305, o: 104, c: 112, h: 98, l: 120, up: false },
    { x: 355, o: 112, c: 78, h: 66, l: 118, up: true },
    { x: 405, o: 78, c: 86, h: 70, l: 94, up: false },
    { x: 455, o: 86, c: 60, h: 50, l: 92, up: true },
    { x: 505, o: 60, c: 70, h: 54, l: 78, up: false },
    { x: 555, o: 70, c: 52, h: 42, l: 76, up: true },
  ];
  const bars = [26, 34, 22, 30, 38, 24, 92, 58, 44, 26, 18];

  return (
    <div className="csa-example">
      <svg viewBox="0 0 680 340" className="csa-example__svg" role="img" aria-labelledby="csa-volume-title">
        <title id="csa-volume-title">Ejemplo ilustrativo de volumen confirmando una ruptura y perdiendo participación después</title>
        <rect x="0" y="0" width="680" height="340" rx="14" fill="#0b0b0e" />
        <line x1="20" y1="188" x2="660" y2="188" stroke="#ffffff" strokeOpacity="0.1" />
        <text x="20" y="24" className="csa-svg-kicker">PRECIO Y VOLUMEN · EJEMPLO ILUSTRATIVO</text>

        {candles.map((candle) => {
          const top = Math.min(candle.o, candle.c);
          const height = Math.max(3, Math.abs(candle.c - candle.o));
          return (
            <g key={candle.x}>
              <line x1={candle.x} y1={candle.h} x2={candle.x} y2={candle.l} stroke={candle.up ? "#2bd576" : "#ff303b"} strokeWidth="1.4" />
              <rect
                x={candle.x - 7}
                y={top}
                width="14"
                height={height}
                rx="2"
                fill={candle.up ? "#2bd576" : "#ff303b"}
              />
            </g>
          );
        })}

        <line x1="20" y1="240" x2="660" y2="240" stroke="#ffffff" strokeOpacity="0.08" strokeDasharray="4 6" />
        <text x="20" y="234" className="csa-svg-label">Volumen medio</text>
        {bars.map((height, index) => (
          <rect
            key={index}
            x={38 + index * 50}
            y={322 - height}
            width="24"
            height={height}
            rx="3"
            fill={index === 6 ? "#2bd576" : "#ffffff"}
            opacity={index === 6 ? 0.9 : 0.18}
          />
        ))}
        <line x1="366" y1="62" x2="366" y2="238" stroke="#2bd576" strokeOpacity="0.45" strokeDasharray="4 5" />
        <text x="380" y="96" className="csa-svg-label csa-svg-label--bull">Ruptura con volumen</text>
        <text x="470" y="270" className="csa-svg-label csa-svg-label--bear">Poca participación</text>
      </svg>
      <p className="csa-example__hint">El volumen no indica dirección por sí solo: ayuda a valorar si el movimiento tiene participación suficiente.</p>
    </div>
  );
}

const confluenceFactors = [
  { label: "Estructura", detail: "Máximos y mínimos crecientes", tone: "bull" },
  { label: "Tendencia", detail: "Precio sobre EMA 50 y EMA 200", tone: "bull" },
  { label: "Impulso", detail: "RSI por encima de 50, sin sobrecompra extrema", tone: "bull" },
  { label: "MACD", detail: "Línea por encima de la señal", tone: "bull" },
  { label: "Volumen", detail: "Sin expansión clara en el último impulso", tone: "warn" },
] as const;

export function ConfluenceExample() {
  return (
    <div className="csa-confluence">
      <div className="csa-confluence__head">
        <div>
          <span className="csa-confluence__kicker">LECTURA POR CAPAS</span>
          <h4>Ejemplo de confluencia</h4>
        </div>
        <span className="csa-tag csa-tag--red">Ilustrativo</span>
      </div>
      <ul className="csa-confluence__list">
        {confluenceFactors.map((factor) => (
          <li key={factor.label} className={`csa-confluence__item csa-confluence__item--${factor.tone}`}>
            <span className="csa-confluence__icon" aria-hidden="true">
              {factor.tone === "bull" ? "✓" : "!"}
            </span>
            <span className="csa-confluence__label">{factor.label}</span>
            <span className="csa-confluence__detail">{factor.detail}</span>
          </li>
        ))}
      </ul>
      <div className="csa-confluence__footer">
        <div className="csa-confluence__score">
          <strong>4 / 5</strong>
          <span>factores alineados</span>
        </div>
        <p>
          Escenario condicionado de sesgo alcista. La falta de volumen impide tratarlo como
          confirmación plena: habría que esperar invalidación o nueva confluencia.
        </p>
      </div>
    </div>
  );
}

export function RiskExample() {
  return (
    <div className="csa-example">
      <svg viewBox="0 0 680 330" className="csa-example__svg" role="img" aria-labelledby="csa-risk-title">
        <title id="csa-risk-title">Ejemplo ilustrativo de entrada, stop loss y take profit con relación riesgo beneficio</title>
        <rect x="0" y="0" width="680" height="330" rx="14" fill="#0b0b0e" />
        <rect x="70" y="62" width="540" height="82" rx="8" fill="#2bd576" fillOpacity="0.08" />
        <rect x="70" y="150" width="540" height="94" rx="8" fill="#ff303b" fillOpacity="0.08" />

        <line x1="70" y1="62" x2="610" y2="62" stroke="#2bd576" strokeWidth="2" />
        <line x1="70" y1="150" x2="610" y2="150" stroke="#f7f7f8" strokeWidth="2" />
        <line x1="70" y1="244" x2="610" y2="244" stroke="#ff303b" strokeWidth="2" />

        <rect x="70" y="140" width="540" height="18" rx="4" fill="#f7f7f8" fillOpacity="0.08" />
        <line x1="70" y1="149" x2="610" y2="149" stroke="#f7f7f8" strokeOpacity="0.35" strokeDasharray="5 5" />

        <text x="82" y="54" className="csa-svg-label csa-svg-label--bull">Take Profit · 2R</text>
        <text x="82" y="136" className="csa-svg-label">Entrada · zona de confluencia</text>
        <text x="82" y="264" className="csa-svg-label csa-svg-label--bear">Stop Loss · tesis invalidada</text>

        <line x1="630" y1="62" x2="630" y2="150" stroke="#2bd576" strokeWidth="1.5" />
        <line x1="630" y1="150" x2="630" y2="244" stroke="#ff303b" strokeWidth="1.5" />
        <text x="638" y="110" className="csa-svg-label csa-svg-label--bull" transform="rotate(90 638 110)">Beneficio potencial</text>
        <text x="638" y="214" className="csa-svg-label csa-svg-label--bear" transform="rotate(90 638 214)">Riesgo definido</text>

        <text x="70" y="296" className="csa-svg-label">Si el stop se respeta, la pérdida máxima está acotada antes de entrar.</text>
        <text x="20" y="26" className="csa-svg-kicker">PLAN TÁCTICO · EJEMPLO ILUSTRATIVO</text>
      </svg>
      <p className="csa-example__hint">No es una operación real ni una recomendación. El ejemplo muestra cómo se distribuyen el riesgo y el objetivo.</p>
    </div>
  );
}
