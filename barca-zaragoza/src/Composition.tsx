import React from "react";
import { Audio } from "@remotion/media";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  staticFile,
  Composition,
  Easing,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

const BLAU = "#004D98";
const GRANA = "#A50044";
const GOLD = "#EDBB00";
const INK = "#0B1020";
const FONT =
  "'Arial Black', 'Helvetica Neue', Helvetica, Arial, sans-serif";

const FPS = 30;
const SCENES = [
  { id: "hook", dur: 90 },
  { id: "insults", dur: 150 },
  { id: "bus", dur: 210 },
  { id: "match", dur: 150 },
  { id: "hero", dur: 150 },
  { id: "red", dur: 180 },
  { id: "why", dur: 150 },
  { id: "after", dur: 150 },
  { id: "outro", dur: 90 },
];
const TOTAL = SCENES.reduce((a, s) => a + s.dur, 0);

type Props = { durs: number[]; voice: boolean[] };

const calculateMetadata: CalculateMetadataFunction<Props> = async () => {
  const durs: number[] = [];
  const voice: boolean[] = [];
  for (const sc of SCENES) {
    try {
      const sec = await getAudioDurationInSeconds(staticFile(`vo/${sc.id}.mp3`));
      durs.push(Math.max(sc.dur, Math.ceil((sec + 0.6) * FPS)));
      voice.push(true);
    } catch {
      durs.push(sc.dur);
      voice.push(false);
    }
  }
  return {
    durationInFrames: durs.reduce((a, b) => a + b, 0),
    props: { durs, voice },
  };
};

export const MyComposition = () => (
  <Composition
    id="BarcaShort"
    component={BarcaShort}
    calculateMetadata={calculateMetadata}
    defaultProps={{ durs: SCENES.map((x) => x.dur), voice: SCENES.map(() => false) }}
    durationInFrames={TOTAL}
    fps={FPS}
    width={1080}
    height={1920}
  />
);

/* ---------- helpers ---------- */

const usePop = (delay = 0, damping = 12) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping } });
};

const fadeIn = (frame: number, start: number, len = 12) =>
  interpolate(frame, [start, start + len], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

const Title: React.FC<{
  children: React.ReactNode;
  delay?: number;
  size?: number;
  color?: string;
  style?: React.CSSProperties;
}> = ({ children, delay = 0, size = 110, color = "white", style }) => {
  const p = usePop(delay);
  return (
    <div
      style={{
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: size,
        lineHeight: 1.05,
        color,
        textAlign: "center",
        textTransform: "uppercase",
        transform: `scale(${p}) translateY(${(1 - p) * 60}px)`,
        opacity: p,
        textShadow: "0 8px 0 rgba(0,0,0,0.35)",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/* Striped Barça-style background (generic stripes, no crest) */
const StripesBg: React.FC<{ dim?: number }> = ({ dim = 0.55 }) => {
  const frame = useCurrentFrame();
  const shift = (frame * 2) % 240;
  return (
    <AbsoluteFill style={{ backgroundColor: BLAU, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: -400,
          transform: `rotate(12deg) translateX(${shift}px)`,
          background: `repeating-linear-gradient(90deg, ${BLAU} 0 120px, ${GRANA} 120px 240px)`,
        }}
      />
      <AbsoluteFill style={{ backgroundColor: `rgba(11,16,32,${dim})` }} />
    </AbsoluteFill>
  );
};

/* Simple 2D player figure */
const Player: React.FC<{
  shirt?: string;
  number?: string;
  armsUp?: number; // 0..1
  glasses?: number; // 0..1 hands to eyes
  scale?: number;
}> = ({ shirt = GRANA, number = "", armsUp = 0, glasses = 0, scale = 1 }) => {
  const armAngleL = interpolate(armsUp, [0, 1], [20, 150]) - glasses * 110;
  const armAngleR = -interpolate(armsUp, [0, 1], [20, 150]) + glasses * 110;
  return (
    <svg width={360 * scale} height={600 * scale} viewBox="0 0 360 600">
      {/* legs */}
      <rect x={135} y={380} width={36} height={170} rx={18} fill="#1d2b53" />
      <rect x={189} y={380} width={36} height={170} rx={18} fill="#1d2b53" />
      <ellipse cx={150} cy={555} rx={34} ry={16} fill="#111" />
      <ellipse cx={210} cy={555} rx={34} ry={16} fill="#111" />
      {/* arms */}
      <g transform={`rotate(${armAngleL} 120 230)`}>
        <rect x={104} y={230} width={32} height={150} rx={16} fill={shirt} />
        <circle cx={120} cy={385} r={20} fill="#c98b5e" />
      </g>
      <g transform={`rotate(${armAngleR} 240 230)`}>
        <rect x={224} y={230} width={32} height={150} rx={16} fill={shirt} />
        <circle cx={240} cy={385} r={20} fill="#c98b5e" />
      </g>
      {/* body: striped shirt */}
      <defs>
        <clipPath id="body">
          <rect x={110} y={210} width={140} height={190} rx={30} />
        </clipPath>
      </defs>
      <g clipPath="url(#body)">
        <rect x={110} y={210} width={140} height={190} fill={BLAU} />
        <rect x={138} y={210} width={28} height={190} fill={shirt} />
        <rect x={194} y={210} width={28} height={190} fill={shirt} />
      </g>
      <text
        x={180}
        y={330}
        textAnchor="middle"
        fontFamily={FONT}
        fontSize={70}
        fontWeight={900}
        fill={GOLD}
      >
        {number}
      </text>
      {/* head */}
      <circle cx={180} cy={150} r={62} fill="#c98b5e" />
      <path d="M118 140 Q180 60 242 140 Q230 100 180 92 Q130 100 118 140Z" fill="#2a1a10" />
      <circle cx={158} cy={155} r={7} fill={INK} />
      <circle cx={202} cy={155} r={7} fill={INK} />
      <path d="M160 185 Q180 200 200 185" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      {/* glasses gesture rings */}
      {glasses > 0.05 && (
        <g opacity={glasses}>
          <circle cx={158} cy={155} r={24} stroke={GOLD} strokeWidth={9} fill="none" />
          <circle cx={202} cy={155} r={24} stroke={GOLD} strokeWidth={9} fill="none" />
          <line x1={182} y1={155} x2={178} y2={155} stroke={GOLD} strokeWidth={9} />
        </g>
      )}
    </svg>
  );
};

const Referee: React.FC<{ cardUp: number }> = ({ cardUp }) => {
  const arm = interpolate(cardUp, [0, 1], [-20, -165]);
  return (
    <svg width={360} height={600} viewBox="0 0 360 600">
      <rect x={135} y={380} width={36} height={170} rx={18} fill="#111" />
      <rect x={189} y={380} width={36} height={170} rx={18} fill="#111" />
      <g transform={`rotate(${arm} 240 230)`}>
        <rect x={224} y={230} width={32} height={150} rx={16} fill="#1b1b1b" />
        <rect x={215} y={370} width={56} height={80} rx={6} fill="#E11D2E" stroke="white" strokeWidth={4} />
      </g>
      <g transform="rotate(15 120 230)">
        <rect x={104} y={230} width={32} height={150} rx={16} fill="#1b1b1b" />
      </g>
      <rect x={110} y={210} width={140} height={190} rx={30} fill="#1b1b1b" />
      <rect x={110} y={250} width={140} height={14} fill={GOLD} />
      <circle cx={180} cy={150} r={62} fill="#e2b48a" />
      <circle cx={158} cy={150} r={7} fill={INK} />
      <circle cx={202} cy={150} r={7} fill={INK} />
      <path d="M155 128 L172 138 M205 128 L188 138" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <path d="M162 190 L198 190" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    </svg>
  );
};

const Ball: React.FC<{ size?: number; rot?: number }> = ({ size = 160, rot = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{ transform: `rotate(${rot}deg)` }}>
    <circle cx={50} cy={50} r={46} fill="white" stroke={INK} strokeWidth={4} />
    <polygon points="50,30 66,42 60,60 40,60 34,42" fill={INK} />
    <path d="M50 30 L50 6 M66 42 L88 34 M60 60 L74 80 M40 60 L26 80 M34 42 L12 34" stroke={INK} strokeWidth={4} />
  </svg>
);

const Caption: React.FC<{ text: string; delay?: number }> = ({ text, delay = 0 }) => {
  const frame = useCurrentFrame();
  const o = fadeIn(frame, delay);
  return (
    <div
      style={{
        position: "absolute",
        bottom: 260,
        left: 70,
        right: 70,
        padding: "28px 36px",
        background: "rgba(0,0,0,0.65)",
        borderRadius: 28,
        borderLeft: `14px solid ${GOLD}`,
        color: "white",
        fontFamily: "Helvetica, Arial, sans-serif",
        fontWeight: 700,
        fontSize: 50,
        lineHeight: 1.25,
        opacity: o,
        transform: `translateY(${(1 - o) * 30}px)`,
      }}
    >
      {text}
    </div>
  );
};

/* ---------- scenes ---------- */

const Hook = () => {
  const frame = useCurrentFrame();
  const bounce = Math.abs(Math.sin(frame / 7)) * 260;
  const shake = frame > 45 ? Math.sin(frame * 2) * 6 : 0;
  return (
    <AbsoluteFill>
      <StripesBg dim={0.35} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 40 }}>
        <div style={{ transform: `translateY(${-bounce}px)` }}>
          <Ball size={200} rot={frame * 8} />
        </div>
        <div style={{ transform: `translateX(${shake}px)` }}>
          <Title size={130} delay={5}>¿Qué le</Title>
          <Title size={130} delay={12}>pasó al</Title>
          <Title size={190} delay={20} color={GOLD}>Barça?</Title>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Match = () => {
  const frame = useCurrentFrame();
  const goals = Math.min(3, Math.floor(interpolate(frame, [40, 115], [0, 3.99], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  const p = usePop(0);
  return (
    <AbsoluteFill>
      <StripesBg />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 260, gap: 60 }}>
        <Title size={80} color={GOLD}>Copa del Rey</Title>
        <div
          style={{
            transform: `scale(${p})`,
            background: INK,
            borderRadius: 40,
            border: `8px solid ${GOLD}`,
            padding: "50px 40px",
            width: 900,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontFamily: FONT,
            color: "white",
          }}
        >
          <div style={{ fontSize: 46, width: 240, textAlign: "center", lineHeight: 1.1 }}>REAL<br />ZARAGOZA</div>
          <div style={{ fontSize: 140, color: GOLD, whiteSpace: "nowrap" }}>
            0 - <span style={{ display: "inline-block", transform: `scale(${1 + (frame % 25 < 6 && frame > 40 ? 0.15 : 0)})` }}>{goals}</span>
          </div>
          <div style={{ fontSize: 46, width: 240, textAlign: "center" }}>BARÇA</div>
        </div>
        <div style={{ display: "flex", gap: 40 }}>
          {[0, 1, 2].map((i) => {
            const s = spring({ frame: frame - (45 + i * 25), fps: FPS, config: { damping: 9 } });
            return (
              <div key={i} style={{ transform: `scale(${s})` }}>
                <Ball size={150} rot={frame * 5} />
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      <Caption delay={20} text="El Barça ganó 0-3 en Zaragoza y pasó a octavos. Todo bien… ¿o no?" />
    </AbsoluteFill>
  );
};

const Hero = () => {
  const frame = useCurrentFrame();
  const arms = interpolate(Math.sin(frame / 6), [-1, 1], [0.6, 1]);
  return (
    <AbsoluteFill>
      <StripesBg />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 180 }}>
        <Title size={90}>El héroe:</Title>
        <Title size={150} delay={8} color={GOLD}>Cancelo</Title>
        <div style={{ marginTop: 30, transform: `translateY(${Math.sin(frame / 5) * 10}px)` }}>
          <Player number="2" armsUp={arms} scale={1.05} />
        </div>
        <div style={{ display: "flex", gap: 30, marginTop: -40 }}>
          {[0, 1, 2].map((i) => {
            const s = spring({ frame: frame - (30 + i * 15), fps: FPS, config: { damping: 8 } });
            return (
              <div
                key={i}
                style={{
                  transform: `scale(${s})`,
                  background: GOLD,
                  color: INK,
                  fontFamily: FONT,
                  fontSize: 54,
                  padding: "14px 30px",
                  borderRadius: 20,
                }}
              >
                🅰️ {i + 1}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
      <Caption delay={50} text="3 asistencias: participó en los 3 goles del primer tiempo." />
    </AbsoluteFill>
  );
};

const Red = () => {
  const frame = useCurrentFrame();
  const glasses = interpolate(frame, [30, 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const card = spring({ frame: frame - 75, fps: FPS, config: { damping: 10 } });
  const flash = frame > 75 && frame < 95 ? interpolate(frame, [75, 95], [0.7, 0]) : 0;
  const shake = frame > 75 && frame < 100 ? Math.sin(frame * 3) * 14 : 0;
  return (
    <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, #2b0710, ${INK})` }} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 170 }}>
        <Title size={120} color="#ff5a6a">Minuto 66</Title>
        <div style={{ display: "flex", alignItems: "flex-end", marginTop: 80 }}>
          <Player number="2" glasses={glasses} scale={1} />
          <Referee cardUp={card} />
        </div>
        <div style={{ marginTop: 20, opacity: card, transform: `scale(${0.6 + card * 0.4}) rotate(${(1 - card) * -25}deg)` }}>
          <div
            style={{
              background: "#E11D2E",
              color: "white",
              fontFamily: FONT,
              fontSize: 96,
              padding: "26px 60px",
              borderRadius: 24,
              border: "8px solid white",
            }}
          >
            ¡ROJA DIRECTA!
          </div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: `rgba(225,29,46,${flash})` }} />
      <Caption delay={110} text="En una jugada sin balón, el árbitro lo expulsó." />
    </AbsoluteFill>
  );
};

const Why = () => {
  const frame = useCurrentFrame();
  const lines = [
    "Acta arbitral:",
    "“Hizo el gesto de las gafas",
    "con ambas manos, mostrando",
    "desaprobación”",
  ];
  const paper = usePop(0, 14);
  return (
    <AbsoluteFill>
      <StripesBg dim={0.75} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 200 }}>
        <Title size={110}>¿Por qué?</Title>
        <div
          style={{
            marginTop: 60,
            width: 880,
            background: "#fbf6e8",
            borderRadius: 18,
            padding: 60,
            boxShadow: "0 30px 60px rgba(0,0,0,0.5)",
            transform: `rotate(${(1 - paper) * 8 - 2}deg) scale(${paper})`,
            fontFamily: "Georgia, serif",
            color: INK,
          }}
        >
          {lines.map((l, i) => {
            const o = fadeIn(frame, 15 + i * 14);
            return (
              <div key={i} style={{ fontSize: i === 0 ? 58 : 52, fontWeight: i === 0 ? 800 : 500, opacity: o, marginBottom: 14 }}>
                {l}
              </div>
            );
          })}
          <svg width={300} height={110} viewBox="0 0 300 110" style={{ marginTop: 20, opacity: fadeIn(frame, 75) }}>
            <circle cx={90} cy={55} r={42} stroke={GRANA} strokeWidth={12} fill="none" />
            <circle cx={210} cy={55} r={42} stroke={GRANA} strokeWidth={12} fill="none" />
            <line x1={132} y1={55} x2={168} y2={55} stroke={GRANA} strokeWidth={12} />
          </svg>
        </div>
      </AbsoluteFill>
      <Caption delay={95} text="Pero en la repetición no se ve del todo claro si lo hizo. 🤔" />
    </AbsoluteFill>
  );
};

const After = () => {
  const frame = useCurrentFrame();
  const items = [
    { icon: "🙏", text: "Cancelo pidió disculpas a Flick" },
    { icon: "⏳", text: "La sanción aún está pendiente" },
    { icon: "🏆", text: "Podría perderse partidos de Copa" },
    { icon: "🤝", text: "El Zaragoza condenó el ataque y pidió disculpas" },
  ];
  return (
    <AbsoluteFill>
      <StripesBg />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 200, gap: 40 }}>
        <Title size={110} color={GOLD}>¿Y ahora?</Title>
        {items.map((it, i) => {
          const s = spring({ frame: frame - (15 + i * 22), fps: FPS, config: { damping: 13 } });
          return (
            <div
              key={i}
              style={{
                width: 900,
                display: "flex",
                alignItems: "center",
                gap: 30,
                background: "rgba(11,16,32,0.85)",
                borderRadius: 30,
                padding: "34px 40px",
                transform: `translateX(${(1 - s) * (i % 2 ? 1100 : -1100)}px)`,
                border: `5px solid ${i === 1 ? GOLD : "rgba(255,255,255,0.15)"}`,
              }}
            >
              <div style={{ fontSize: 90 }}>{it.icon}</div>
              <div style={{ fontFamily: "Helvetica, Arial, sans-serif", fontWeight: 800, fontSize: 52, color: "white" }}>
                {it.text}
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Outro = () => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame / 4) * 0.04;
  return (
    <AbsoluteFill>
      <StripesBg dim={0.4} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 50 }}>
        <Title size={120}>¿Fue justa</Title>
        <Title size={150} delay={8} color="#ff5a6a">la roja?</Title>
        <div style={{ transform: `scale(${pulse})`, marginTop: 40 }}>
          <Title size={72} delay={20} color={GOLD}>Comenta 👇</Title>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};


const Bubble: React.FC<{ x: number; y: number; delay: number; text: string; flip?: boolean }> = ({ x, y, delay, text, flip }) => {
  const frame = useCurrentFrame();
  const s = spring({ frame: frame - delay, fps: FPS, config: { damping: 8 } });
  const wob = Math.sin((frame + delay) / 4) * 4;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `scale(${s}) rotate(${(flip ? -1 : 1) * (6 + wob)}deg)`,
        background: "white",
        color: "#E11D2E",
        fontFamily: FONT,
        fontSize: 64,
        padding: "22px 36px",
        borderRadius: 50,
        border: `8px solid ${INK}`,
        boxShadow: "0 10px 0 rgba(0,0,0,0.35)",
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

const Fan: React.FC<{ x: number; color: string; delay: number }> = ({ x, color, delay }) => {
  const frame = useCurrentFrame();
  const jump = Math.abs(Math.sin((frame + delay) / 5)) * 30;
  const arm = Math.sin((frame + delay) / 4) * 25;
  return (
    <svg
      width={220}
      height={360}
      viewBox="0 0 220 360"
      style={{ position: "absolute", left: x, bottom: 560 + jump }}
    >
      <g transform={`rotate(${-140 + arm} 70 150)`}>
        <rect x={58} y={150} width={24} height={110} rx={12} fill={color} />
      </g>
      <g transform={`rotate(${140 - arm} 150 150)`}>
        <rect x={138} y={150} width={24} height={110} rx={12} fill={color} />
      </g>
      <rect x={60} y={130} width={100} height={150} rx={26} fill={color} />
      <rect x={60} y={170} width={100} height={18} fill="white" />
      <circle cx={110} cy={85} r={50} fill="#d9a77c" />
      <path d="M88 72 L102 80 M132 72 L118 80" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <ellipse cx={110} cy={110} rx={16} ry={12} fill={INK} />
      <rect x={75} y={280} width={26} height={80} rx={12} fill="#222" />
      <rect x={119} y={280} width={26} height={80} rx={12} fill="#222" />
    </svg>
  );
};

const Insults = () => {
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, #1a1030, ${INK})` }} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 170 }}>
        <Title size={90}>Antes del partido…</Title>
        <Title size={120} delay={8} color="#ff5a6a">Insultos</Title>
      </AbsoluteFill>
      <Bubble x={90} y={560} delay={20} text="¡#@$%!" />
      <Bubble x={560} y={680} delay={32} text="¡&%$#!" flip />
      <Bubble x={250} y={830} delay={44} text="¡*@#&!" />
      {[0, 1, 2, 3].map((i) => (
        <Fan key={i} x={40 + i * 250} color={i % 2 ? "#1e4fbf" : "white"} delay={i * 7} />
      ))}
      <Caption delay={60} text="Cerca del hotel, aficionados locales gritaron cánticos ofensivos contra el club y contra Cataluña." />
    </AbsoluteFill>
  );
};

const Projectile: React.FC<{ kind: "rock" | "bottle" | "can"; start: number; fromX: number; toX: number; toY: number }> = ({ kind, start, fromX, toX, toY }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [start, start + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (frame < start || t >= 1) return null;
  const x = interpolate(t, [0, 1], [fromX, toX]);
  const y = interpolate(t, [0, 1], [1700, toY]) - Math.sin(t * Math.PI) * 300;
  const rot = t * 720;
  const shape =
    kind === "rock" ? (
      <svg width={70} height={60}><path d="M8 40 L18 10 L48 4 L66 28 L52 56 L16 56Z" fill="#7a7368" stroke={INK} strokeWidth={4} /></svg>
    ) : kind === "bottle" ? (
      <svg width={40} height={110}><rect x={12} y={0} width={16} height={30} fill="#2f7d3a" stroke={INK} strokeWidth={3} /><rect x={4} y={28} width={32} height={78} rx={10} fill="#3fa04d" stroke={INK} strokeWidth={4} /></svg>
    ) : (
      <svg width={50} height={80}><rect x={4} y={4} width={42} height={72} rx={8} fill="#d33" stroke={INK} strokeWidth={4} /><rect x={4} y={30} width={42} height={14} fill="white" /></svg>
    );
  return <div style={{ position: "absolute", left: x, top: y, transform: `rotate(${rot}deg)` }}>{shape}</div>;
};

const Crack: React.FC<{ x: number; y: number; at: number }> = ({ x, y, at }) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [at, at + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (s === 0) return null;
  return (
    <svg width={200} height={170} viewBox="-100 -85 200 170" style={{ position: "absolute", left: x - 100, top: y - 85, transform: `scale(${s})` }}>
      {[0, 50, 110, 160, 215, 270, 320].map((a, i) => {
        const r = 70 + (i % 3) * 15;
        const rad = (a * Math.PI) / 180;
        const mx = Math.cos(rad + 0.25) * r * 0.5;
        const my = Math.sin(rad + 0.25) * r * 0.5;
        return <path key={i} d={`M0 0 L${mx} ${my} L${Math.cos(rad) * r} ${Math.sin(rad) * r}`} stroke="white" strokeWidth={5} fill="none" strokeLinecap="round" />;
      })}
      <circle r={30} stroke="white" strokeWidth={4} fill="none" />
      <circle r={10} fill="white" />
    </svg>
  );
};

const Bus = () => {
  const frame = useCurrentFrame();
  const drive = interpolate(frame, [0, 40], [-1100, 0], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const hit1 = 70;
  const hit2 = 100;
  const shakeAmt = (frame > hit1 && frame < hit1 + 10) || (frame > hit2 && frame < hit2 + 10) ? 18 : 0;
  const shake = Math.sin(frame * 3) * shakeAmt;
  const wheel = frame * 12;
  const busTop = 820;
  const shieldS = spring({ frame: frame - 130, fps: FPS, config: { damping: 10 } });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, #3a1520, #140a12 60%, #2a2a2a 60%)` }} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 170 }}>
        <Title size={90}>Llegada al estadio:</Title>
        <Title size={110} delay={8} color="#ff5a6a">¡Atacan el bus!</Title>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 40 + drive + shake, top: busTop }}>
        <svg width={1000} height={420} viewBox="0 0 1000 420">
          <rect x={10} y={20} width={960} height={330} rx={40} fill={BLAU} stroke={INK} strokeWidth={8} />
          <rect x={10} y={230} width={960} height={40} fill={GRANA} />
          <rect x={10} y={270} width={960} height={20} fill={GOLD} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={60 + i * 200} y={60} width={170} height={130} rx={14} fill="#9fd3ff" stroke={INK} strokeWidth={6} />
          ))}
          <rect x={860} y={60} width={90} height={230} rx={12} fill="#9fd3ff" stroke={INK} strokeWidth={6} />
          <text x={440} y={335} textAnchor="middle" fontFamily={FONT} fontSize={44} fill="white">FC BARCELONA</text>
          {[180, 800].map((cx) => (
            <g key={cx} transform={`rotate(${wheel} ${cx} 360)`}>
              <circle cx={cx} cy={360} r={55} fill="#111" />
              <circle cx={cx} cy={360} r={22} fill="#aaa" />
              <rect x={cx - 4} y={310} width={8} height={30} fill="#aaa" />
            </g>
          ))}
        </svg>
        <Crack x={345} y={125} at={hit1} />
        <Crack x={545} y={125} at={hit2} />
      </div>
      <Projectile kind="rock" start={52} fromX={100} toX={360} toY={busTop + 100} />
      <Projectile kind="bottle" start={60} fromX={900} toX={620} toY={busTop + 90} />
      <Projectile kind="can" start={70} fromX={300} toX={480} toY={busTop + 80} />
      <Projectile kind="rock" start={82} fromX={980} toX={560} toY={busTop + 100} />
      <Projectile kind="can" start={95} fromX={60} toX={200} toY={busTop + 90} />
      <div
        style={{
          position: "absolute",
          top: 1290,
          width: "100%",
          display: "flex",
          justifyContent: "center",
          gap: 30,
        }}
      >
        {["🚔 Escolta policial", "✅ Sin heridos"].map((t, i) => (
          <div
            key={t}
            style={{
              transform: `scale(${spring({ frame: frame - (130 + i * 12), fps: FPS, config: { damping: 10 } })})`,
              background: i ? "#16a34a" : "#1d4ed8",
              color: "white",
              fontFamily: FONT,
              fontSize: 46,
              padding: "18px 30px",
              borderRadius: 20,
              opacity: shieldS > 0 ? 1 : 0,
            }}
          >
            {t}
          </div>
        ))}
      </div>
      <Caption delay={60} text="Lanzaron piedras, botellas y latas. Se rompieron cristales del autobús." />
    </AbsoluteFill>
  );
};

const COMPONENTS: Record<string, React.FC> = {
  hook: Hook,
  insults: Insults,
  bus: Bus,
  match: Match,
  hero: Hero,
  red: Red,
  why: Why,
  after: After,
  outro: Outro,
};

export const BarcaShort: React.FC<Props> = ({ durs, voice }) => {
  const frame = useCurrentFrame();
  const total = durs.reduce((a, b) => a + b, 0);
  let from = 0;
  const progress = interpolate(frame, [0, total], [0, 100], { easing: Easing.linear });
  return (
    <AbsoluteFill style={{ backgroundColor: INK }}>
      {SCENES.map((s, i) => {
        const C = COMPONENTS[s.id];
        const el = (
          <Sequence key={s.id} from={from} durationInFrames={durs[i]} premountFor={15}>
            <C />
            {voice[i] ? <Audio src={staticFile(`vo/${s.id}.mp3`)} /> : null}
          </Sequence>
        );
        from += durs[i];
        return el;
      })}
      <div style={{ position: "absolute", top: 0, left: 0, height: 14, width: `${progress}%`, background: GOLD }} />
    </AbsoluteFill>
  );
};
