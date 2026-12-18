import React from "react";
import { Audio } from "@remotion/media";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Composition,
  Easing,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";

const FPS = 30;
const GOLD = "#F5C542";
const RED = "#C8102E";
const INK = "#0B1020";
const FONT = "'Arial Black', 'Helvetica Neue', Helvetica, Arial, sans-serif";
const SANS = "Helvetica, Arial, sans-serif";

type Team = { name: string; short: string; c1: string; c2: string; stripes?: boolean; cat?: string };

const T: Record<string, Team> = {
  europa: { name: "CE Europa", short: "EUR", c1: "#1d4ed8", c2: "#ffffff", stripes: true, cat: "1ª RFEF" },
  madrid: { name: "Real Madrid", short: "RMA", c1: "#ffffff", c2: "#3b2b8f", cat: "LaLiga" },
  sporting: { name: "Sporting", short: "SPO", c1: "#d00f2a", c2: "#ffffff", stripes: true, cat: "2ª División" },
  barca: { name: "FC Barcelona", short: "FCB", c1: "#004D98", c2: "#A50044", stripes: true, cat: "LaLiga" },
  majadahonda: { name: "Rayo Majadahonda", short: "RMJ", c1: "#ffffff", c2: "#d00f2a", cat: "1ª RFEF" },
  atleti: { name: "Atlético", short: "ATM", c1: "#cb3524", c2: "#ffffff", stripes: true, cat: "LaLiga" },
  antequera: { name: "Antequera", short: "ANT", c1: "#15803d", c2: "#ffffff", stripes: true, cat: "1ª RFEF" },
  realsociedad: { name: "Real Sociedad", short: "RSO", c1: "#0b5fb3", c2: "#ffffff", stripes: true, cat: "LaLiga" },
  castellon: { name: "Castellón", short: "CAS", c1: "#111111", c2: "#ffffff", stripes: true },
  betis: { name: "Betis", short: "BET", c1: "#0b8a3a", c2: "#ffffff", stripes: true },
  valencia: { name: "Valencia", short: "VAL", c1: "#ffffff", c2: "#111111" },
  alaves: { name: "Alavés", short: "ALA", c1: "#1e40af", c2: "#ffffff", stripes: true },
  athletic: { name: "Athletic", short: "ATH", c1: "#d00f2a", c2: "#ffffff", stripes: true },
  depor: { name: "Deportivo", short: "DEP", c1: "#1d4ed8", c2: "#ffffff", stripes: true },
  tenerife: { name: "Tenerife", short: "TEN", c1: "#ffffff", c2: "#1d4ed8" },
  sevilla: { name: "Sevilla", short: "SEV", c1: "#ffffff", c2: "#d00f2a" },
};

const SCENES = [
  { id: "hook", dur: 90 },
  { id: "format", dur: 150 },
  { id: "madrid", dur: 120 },
  { id: "barca", dur: 120 },
  { id: "atleti", dur: 120 },
  { id: "rso", dur: 105 },
  { id: "rest", dur: 210 },
  { id: "dates", dur: 120 },
  { id: "outro", dur: 90 },
];
const TOTAL = SCENES.reduce((a, s) => a + s.dur, 0);

type Props = { durs: number[]; voice: boolean[] };

const calculateMetadata: CalculateMetadataFunction<Props> = async () => {
  const durs: number[] = [];
  const voice: boolean[] = [];
  for (const sc of SCENES) {
    try {
      const sec = await getAudioDurationInSeconds(staticFile(`vo-sorteo/${sc.id}.mp3`));
      durs.push(Math.max(sc.dur, Math.ceil((sec + 0.6) * FPS)));
      voice.push(true);
    } catch {
      durs.push(sc.dur);
      voice.push(false);
    }
  }
  return { durationInFrames: durs.reduce((a, b) => a + b, 0), props: { durs, voice } };
};

export const SorteoComposition = () => (
  <Composition
    id="SorteoCopa"
    component={SorteoCopa}
    calculateMetadata={calculateMetadata}
    defaultProps={{ durs: SCENES.map((x) => x.dur), voice: SCENES.map(() => false) }}
    durationInFrames={TOTAL}
    fps={FPS}
    width={1080}
    height={1920}
  />
);

/* ---------- helpers ---------- */

const sp = (frame: number, delay: number, damping = 12) =>
  spring({ frame: frame - delay, fps: FPS, config: { damping } });

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Bg: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 35%, #7a0f22 0%, #3a0712 45%, ${INK} 100%)` }}>
      {/* light rays */}
      <AbsoluteFill style={{ opacity: 0.12, transform: `rotate(${frame * 0.2}deg) scale(2)` }}>
        <div
          style={{
            width: "100%",
            height: "100%",
            background: `repeating-conic-gradient(from 0deg at 50% 50%, ${GOLD} 0deg 6deg, transparent 6deg 24deg)`,
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Title: React.FC<{ children: React.ReactNode; delay?: number; size?: number; color?: string }> = ({
  children,
  delay = 0,
  size = 100,
  color = "white",
}) => {
  const frame = useCurrentFrame();
  const p = sp(frame, delay);
  return (
    <div
      style={{
        fontFamily: FONT,
        fontSize: size,
        lineHeight: 1.05,
        color,
        textAlign: "center",
        textTransform: "uppercase",
        opacity: p,
        transform: `scale(${p}) translateY(${(1 - p) * 50}px)`,
        textShadow: "0 8px 0 rgba(0,0,0,0.4)",
      }}
    >
      {children}
    </div>
  );
};

const Caption: React.FC<{ text: string; delay?: number }> = ({ text, delay = 0 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [delay, delay + 12], [0, 1], clamp);
  return (
    <div
      style={{
        position: "absolute",
        bottom: 250,
        left: 70,
        right: 70,
        padding: "28px 36px",
        background: "rgba(0,0,0,0.65)",
        borderRadius: 28,
        borderLeft: `14px solid ${GOLD}`,
        color: "white",
        fontFamily: SANS,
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

/* Generic shield (no real crests) */
const Shield: React.FC<{ team: Team; size?: number }> = ({ team, size = 260 }) => {
  const id = `clip-${team.short}`;
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 200 230">
      <defs>
        <clipPath id={id}>
          <path d="M100 6 L190 36 L182 130 Q170 196 100 224 Q30 196 18 130 L10 36 Z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect width={200} height={230} fill={team.c1} />
        {team.stripes
          ? [0, 1, 2, 3, 4].map((i) => <rect key={i} x={i * 44 + 22} y={0} width={22} height={230} fill={team.c2} />)
          : <rect x={0} y={150} width={200} height={30} fill={team.c2} />}
        <rect x={0} y={72} width={200} height={62} fill="rgba(11,16,32,0.82)" />
      </g>
      <path d="M100 6 L190 36 L182 130 Q170 196 100 224 Q30 196 18 130 L10 36 Z" fill="none" stroke={GOLD} strokeWidth={9} />
      <text x={100} y={118} textAnchor="middle" fontFamily={FONT} fontSize={46} fill="white">
        {team.short}
      </text>
    </svg>
  );
};

/* Draw drum (bombo) */
const Bombo: React.FC<{ size?: number; spin?: number }> = ({ size = 420, spin = 0 }) => {
  const balls = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  return (
    <svg width={size} height={size * 1.25} viewBox="0 0 400 500">
      <rect x={170} y={380} width={60} height={80} fill="#b8892a" />
      <rect x={90} y={450} width={220} height={36} rx={12} fill={GOLD} stroke={INK} strokeWidth={6} />
      <circle cx={200} cy={200} r={180} fill="rgba(255,255,255,0.12)" stroke={GOLD} strokeWidth={10} />
      <g transform={`rotate(${spin} 200 200)`}>
        {balls.map((b) => {
          const a = (b / balls.length) * Math.PI * 2;
          const r = 60 + (b % 3) * 35;
          return (
            <g key={b}>
              <circle cx={200 + Math.cos(a) * r} cy={200 + Math.sin(a) * r} r={30} fill="#fdf6e3" stroke={INK} strokeWidth={4} />
              <circle cx={200 + Math.cos(a) * r - 9} cy={200 + Math.sin(a) * r - 9} r={8} fill="white" opacity={0.9} />
            </g>
          );
        })}
        <line x1={20} y1={200} x2={380} y2={200} stroke={GOLD} strokeWidth={6} opacity={0.6} />
        <line x1={200} y1={20} x2={200} y2={380} stroke={GOLD} strokeWidth={6} opacity={0.6} />
      </g>
      <ellipse cx={150} cy={110} rx={60} ry={30} fill="white" opacity={0.25} />
    </svg>
  );
};

const Trophy: React.FC<{ size?: number }> = ({ size = 220 }) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 200 240">
    <path d="M50 20 H150 V80 Q150 140 100 150 Q50 140 50 80 Z" fill={GOLD} stroke={INK} strokeWidth={6} />
    <path d="M50 40 Q10 40 14 80 Q20 115 58 115" fill="none" stroke={GOLD} strokeWidth={12} />
    <path d="M150 40 Q190 40 186 80 Q180 115 142 115" fill="none" stroke={GOLD} strokeWidth={12} />
    <rect x={88} y={148} width={24} height={40} fill={GOLD} stroke={INK} strokeWidth={5} />
    <rect x={55} y={186} width={90} height={34} rx={6} fill="#7a4b0c" stroke={INK} strokeWidth={5} />
    <path d="M70 40 Q75 90 100 110" stroke="white" strokeWidth={8} opacity={0.4} fill="none" strokeLinecap="round" />
  </svg>
);

/* ---------- scenes ---------- */

const Hook = () => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 6) * 12;
  return (
    <AbsoluteFill>
      <Bg />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 220, gap: 30 }}>
        <div style={{ transform: `translateY(${bob}px) scale(${sp(frame, 0, 9)})` }}>
          <Trophy size={260} />
        </div>
        <Title size={110} delay={8}>¡Sorteo de</Title>
        <Title size={150} delay={14} color={GOLD}>Copa del Rey!</Title>
        <div style={{ marginTop: 30 }}>
          <Title size={80} delay={24}>Octavos de final</Title>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Format = () => {
  const frame = useCurrentFrame();
  const spin = frame * 6;
  const chips = ["⚽ Partido único", "🏟️ En casa del de menor categoría", "✈️ Los grandes, fuera"];
  return (
    <AbsoluteFill>
      <Bg />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 170, gap: 30 }}>
        <Title size={96}>Las reglas</Title>
        <div style={{ transform: `scale(${sp(frame, 4)})` }}>
          <Bombo size={380} spin={spin} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24, alignItems: "center" }}>
          {chips.map((c, i) => {
            const s = sp(frame, 25 + i * 22, 11);
            return (
              <div
                key={c}
                style={{
                  transform: `translateX(${(1 - s) * (i % 2 ? 1100 : -1100)}px)`,
                  background: i === 2 ? GOLD : "rgba(11,16,32,0.85)",
                  color: i === 2 ? INK : "white",
                  fontFamily: SANS,
                  fontWeight: 800,
                  fontSize: 50,
                  padding: "22px 40px",
                  borderRadius: 26,
                  border: `4px solid ${GOLD}`,
                }}
              >
                {c}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* Ball pops out of the drum, cracks open to reveal the tie */
const Tie: React.FC<{ home: Team; away: Team; label: string; caption: string; hot?: boolean }> = ({
  home,
  away,
  label,
  caption,
  hot,
}) => {
  const frame = useCurrentFrame();
  const ballY = interpolate(frame, [0, 18], [700, 0], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const open = interpolate(frame, [20, 30], [0, 1], clamp);
  const homeS = sp(frame, 26, 10);
  const awayS = sp(frame, 34, 10);
  const vs = sp(frame, 42, 8);
  const shake = hot && frame > 42 && frame < 56 ? Math.sin(frame * 3) * 8 : 0;
  return (
    <AbsoluteFill style={{ transform: `translateX(${shake}px)` }}>
      <Bg />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 170 }}>
        <Title size={70} color={GOLD}>{label}</Title>
      </AbsoluteFill>
      {/* ball halves */}
      <div
        style={{
          position: "absolute",
          left: 540 - 110,
          top: 720 + ballY,
          width: 220,
          height: 220,
          opacity: 1 - open,
        }}
      >
        <svg width={220} height={220} viewBox="0 0 100 100">
          <circle cx={50} cy={50} r={46} fill="#fdf6e3" stroke={INK} strokeWidth={4} />
          <text x={50} y={60} textAnchor="middle" fontFamily={FONT} fontSize={28} fill={RED}>?</text>
        </svg>
      </div>
      {/* reveal */}
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 560 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${homeS}) translateX(${(1 - homeS) * -300}px)` }}>
            <Shield team={home} size={280} />
            <div style={{ fontFamily: FONT, color: "white", fontSize: 48, marginTop: 14, textAlign: "center", width: 360 }}>{home.name}</div>
            {home.cat ? <div style={{ fontFamily: SANS, fontWeight: 800, color: GOLD, fontSize: 36 }}>{home.cat} · 🏠 Local</div> : null}
          </div>
          <div
            style={{
              fontFamily: FONT,
              fontSize: 110,
              color: GOLD,
              transform: `scale(${vs}) rotate(${(1 - vs) * 40}deg)`,
              textShadow: "0 8px 0 rgba(0,0,0,0.5)",
            }}
          >
            VS
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${awayS}) translateX(${(1 - awayS) * 300}px)` }}>
            <Shield team={away} size={280} />
            <div style={{ fontFamily: FONT, color: "white", fontSize: 48, marginTop: 14, textAlign: "center", width: 360 }}>{away.name}</div>
            {away.cat ? <div style={{ fontFamily: SANS, fontWeight: 800, color: GOLD, fontSize: 36 }}>{away.cat} · ✈️ Visitante</div> : null}
          </div>
        </div>
      </AbsoluteFill>
      <Caption delay={50} text={caption} />
    </AbsoluteFill>
  );
};

const Rest = () => {
  const frame = useCurrentFrame();
  const ties: [Team, Team][] = [
    [T.castellon, T.betis],
    [T.valencia, T.alaves],
    [T.athletic, T.depor],
    [T.tenerife, T.sevilla],
  ];
  return (
    <AbsoluteFill>
      <Bg />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 170, gap: 34 }}>
        <Title size={100}>Y además…</Title>
        {ties.map(([a, b], i) => {
          const s = sp(frame, 15 + i * 26, 12);
          return (
            <div
              key={a.short}
              style={{
                width: 940,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                background: "rgba(11,16,32,0.85)",
                border: `4px solid ${GOLD}`,
                borderRadius: 30,
                padding: "14px 26px",
                transform: `translateX(${(1 - s) * (i % 2 ? 1200 : -1200)}px)`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 16, width: 380 }}>
                <Shield team={a} size={110} />
                <div style={{ fontFamily: FONT, color: "white", fontSize: 44 }}>{a.name}</div>
              </div>
              <div style={{ fontFamily: FONT, color: GOLD, fontSize: 52 }}>VS</div>
              <div style={{ display: "flex", alignItems: "center", gap: 16, width: 380, justifyContent: "flex-end" }}>
                <div style={{ fontFamily: FONT, color: "white", fontSize: 44, textAlign: "right" }}>{b.name}</div>
                <Shield team={b} size={110} />
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Dates = () => {
  const frame = useCurrentFrame();
  const days = ["5", "6", "7"];
  return (
    <AbsoluteFill>
      <Bg />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 260, gap: 60 }}>
        <Title size={100}>¿Cuándo?</Title>
        <div style={{ display: "flex", gap: 40 }}>
          {days.map((d, i) => {
            const s = sp(frame, 12 + i * 14, 9);
            return (
              <div
                key={d}
                style={{
                  width: 260,
                  borderRadius: 30,
                  overflow: "hidden",
                  background: "white",
                  boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
                  transform: `scale(${s}) rotate(${(i - 1) * 4}deg)`,
                }}
              >
                <div style={{ background: RED, color: "white", fontFamily: FONT, fontSize: 44, textAlign: "center", padding: 16 }}>ENERO</div>
                <div style={{ color: INK, fontFamily: FONT, fontSize: 170, textAlign: "center", padding: "10px 0 24px" }}>{d}</div>
              </div>
            );
          })}
        </div>
        <Title size={64} delay={55} color={GOLD}>Partido único · ¡a todo o nada!</Title>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Outro = () => {
  const frame = useCurrentFrame();
  const pulse = 1 + Math.sin(frame / 4) * 0.04;
  return (
    <AbsoluteFill>
      <Bg />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 40 }}>
        <Title size={120}>¿Quién dará</Title>
        <Title size={150} delay={8} color={GOLD}>la sorpresa?</Title>
        <div style={{ transform: `scale(${pulse})`, marginTop: 30 }}>
          <Title size={72} delay={18}>Comenta 👇</Title>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const COMPONENTS: Record<string, React.FC> = {
  hook: Hook,
  format: Format,
  madrid: () => (
    <Tie home={T.europa} away={T.madrid} label="Bola 1" hot caption="El Real Madrid visitará al Europa, de Primera Federación." />
  ),
  barca: () => <Tie home={T.sporting} away={T.barca} label="Bola 2" hot caption="El Barça viaja a Gijón para medirse al Sporting." />,
  atleti: () => <Tie home={T.majadahonda} away={T.atleti} label="Bola 3" caption="El Atlético jugará en el campo del Rayo Majadahonda." />,
  rso: () => <Tie home={T.antequera} away={T.realsociedad} label="Bola 4" caption="La Real Sociedad visitará al Antequera." />,
  rest: Rest,
  dates: Dates,
  outro: Outro,
};

export const SorteoCopa: React.FC<Props> = ({ durs, voice }) => {
  const frame = useCurrentFrame();
  const total = durs.reduce((a, b) => a + b, 0);
  let from = 0;
  const progress = interpolate(frame, [0, total], [0, 100]);
  return (
    <AbsoluteFill style={{ backgroundColor: INK }}>
      {SCENES.map((s, i) => {
        const C = COMPONENTS[s.id];
        const el = (
          <Sequence key={s.id} from={from} durationInFrames={durs[i]} premountFor={15}>
            <C />
            {voice[i] ? <Audio src={staticFile(`vo-sorteo/${s.id}.mp3`)} /> : null}
          </Sequence>
        );
        from += durs[i];
        return el;
      })}
      <div style={{ position: "absolute", top: 0, left: 0, height: 14, width: `${progress}%`, background: GOLD }} />
    </AbsoluteFill>
  );
};
