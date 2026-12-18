import React from "react";
import { Audio } from "@remotion/media";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Composition,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Caption, Shield, Team, Title, Trophy, clamp, sp } from "./Sorteo";

const FPS = 30;
const GOLD = "#F5C542";
const NAVY = "#071233";
const PINK = "#ff4f9a";
const FONT = "'Arial Black', 'Helvetica Neue', Helvetica, Arial, sans-serif";
const SANS = "Helvetica, Arial, sans-serif";

const T: Record<string, Team> = {
  lyon: { name: "Lyon", short: "OL", c1: "#ffffff", c2: "#1d4ed8" },
  bayern: { name: "Bayern", short: "BAY", c1: "#dc052d", c2: "#ffffff" },
  chelsea: { name: "Chelsea", short: "CHE", c1: "#034694", c2: "#ffffff" },
  barca: { name: "Barça", short: "FCB", c1: "#004D98", c2: "#A50044", stripes: true },
  madrid: { name: "Real Madrid", short: "RMA", c1: "#ffffff", c2: "#3b2b8f" },
  city: { name: "Man. City", short: "MCI", c1: "#6cabdd", c2: "#ffffff" },
  arsenal: { name: "Arsenal", short: "ARS", c1: "#ef0107", c2: "#ffffff" },
  juve: { name: "Juventus", short: "JUV", c1: "#111111", c2: "#ffffff", stripes: true },
  psg: { name: "PSG", short: "PSG", c1: "#0b1f4b", c2: "#da291c" },
  parisfc: { name: "Paris FC", short: "PFC", c1: "#0f2a5c", c2: "#9bd3f5" },
  benfica: { name: "Benfica", short: "SLB", c1: "#e30613", c2: "#ffffff" },
  roma: { name: "Roma", short: "ROM", c1: "#8e1f2f", c2: "#f0bc42" },
};

const SCENES = [
  { id: "hook", dur: 120 },
  { id: "format", dur: 150 },
  { id: "playoffs", dur: 240 },
  { id: "barca", dur: 180 },
  { id: "madrid", dur: 150 },
  { id: "rest", dur: 150 },
  { id: "dates", dur: 180 },
  { id: "outro", dur: 90 },
];
const TOTAL = SCENES.reduce((a, s) => a + s.dur, 0);

type Props = { durs: number[]; voice: boolean[] };

const calculateMetadata: CalculateMetadataFunction<Props> = async () => {
  const durs: number[] = [];
  const voice: boolean[] = [];
  for (const sc of SCENES) {
    try {
      const sec = await getAudioDurationInSeconds(staticFile(`vo-champions/${sc.id}.mp3`));
      durs.push(Math.max(sc.dur, Math.ceil((sec + 0.6) * FPS)));
      voice.push(true);
    } catch {
      durs.push(sc.dur);
      voice.push(false);
    }
  }
  return { durationInFrames: durs.reduce((a, b) => a + b, 0), props: { durs, voice } };
};

export const ChampionsComposition = () => (
  <Composition
    id="SorteoChampionsFem"
    component={SorteoChampionsFem}
    calculateMetadata={calculateMetadata}
    defaultProps={{ durs: SCENES.map((x) => x.dur), voice: SCENES.map(() => false) }}
    durationInFrames={TOTAL}
    fps={FPS}
    width={1080}
    height={1920}
  />
);

/* starry night background */
const STARS = Array.from({ length: 70 }, (_, i) => ({
  x: (i * 137.5) % 1080,
  y: (i * 263.7) % 1920,
  r: 2 + (i % 4),
  p: i * 0.7,
}));

const Bg: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 30%, #1b2f7a 0%, #0c1a4d 45%, ${NAVY} 100%)` }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        {STARS.map((s, i) => (
          <circle key={i} cx={s.x} cy={(s.y + frame * 0.6) % 1920} r={s.r} fill="white" opacity={0.3 + 0.5 * Math.abs(Math.sin(frame / 15 + s.p))} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

const Row: React.FC<{ a: Team; b: Team; delay: number; dir: number; highlight?: boolean; mid?: string }> = ({
  a,
  b,
  delay,
  dir,
  highlight,
  mid = "VS",
}) => {
  const frame = useCurrentFrame();
  const s = sp(frame, delay, 12);
  return (
    <div
      style={{
        width: 940,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "rgba(7,18,51,0.88)",
        border: `4px solid ${highlight ? PINK : GOLD}`,
        borderRadius: 30,
        padding: "14px 26px",
        transform: `translateX(${(1 - s) * dir * 1200}px)`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16, width: 380 }}>
        <Shield team={a} size={110} />
        <div style={{ fontFamily: FONT, color: "white", fontSize: 44 }}>{a.name}</div>
      </div>
      <div style={{ fontFamily: FONT, color: highlight ? PINK : GOLD, fontSize: 50 }}>{mid}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 16, width: 380, justifyContent: "flex-end" }}>
        <div style={{ fontFamily: FONT, color: "white", fontSize: 44, textAlign: "right" }}>{b.name}</div>
        <Shield team={b} size={110} />
      </div>
    </div>
  );
};

/* Bracket: a seeded team awaits the winner of a play-off */
const Bracket: React.FC<{ seed: Team; p1: Team; p2: Team; label: string; caption: string; hot?: boolean }> = ({
  seed,
  p1,
  p2,
  label,
  caption,
  hot,
}) => {
  const frame = useCurrentFrame();
  const line = interpolate(frame, [30, 55], [0, 1], clamp);
  const seedS = sp(frame, 55, 9);
  const q = sp(frame, 70, 8);
  const pulse = hot ? 1 + Math.sin(frame / 5) * 0.05 : 1;
  return (
    <AbsoluteFill>
      <Bg />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Title size={86} color={hot ? PINK : GOLD}>{label}</Title>
      </AbsoluteFill>
      {/* play-off pair, left column */}
      <div style={{ position: "absolute", left: 60, top: 470, display: "flex", flexDirection: "column", gap: 150 }}>
        {[p1, p2].map((t, i) => {
          const s = sp(frame, 6 + i * 10, 11);
          return (
            <div key={t.name} style={{ display: "flex", alignItems: "center", gap: 18, transform: `translateX(${(1 - s) * -600}px)` }}>
              <Shield team={t} size={170} />
              <div style={{ fontFamily: FONT, color: "white", fontSize: 46, width: 230 }}>{t.name}</div>
            </div>
          );
        })}
      </div>
      {/* bracket lines */}
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <path
          d="M 470 570 H 560 V 935 H 640 M 470 1300 H 560 V 935"
          stroke={GOLD}
          strokeWidth={10}
          fill="none"
          strokeDasharray={1400}
          strokeDashoffset={1400 * (1 - line)}
          strokeLinecap="round"
        />
      </svg>
      {/* winner slot */}
      <div style={{ position: "absolute", left: 560, top: 860, transform: `scale(${q})` }}>
        <div style={{ width: 150, height: 150, borderRadius: 75, background: "rgba(255,255,255,0.12)", border: `6px dashed ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, color: GOLD, fontSize: 90 }}>?</div>
      </div>
      {/* seeded team */}
      <div style={{ position: "absolute", right: 40, top: 720, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${seedS * pulse})` }}>
        <div style={{ fontFamily: FONT, color: hot ? PINK : GOLD, fontSize: 40, marginBottom: 10 }}>CUARTOS</div>
        <Shield team={seed} size={230} />
        <div style={{ fontFamily: FONT, color: "white", fontSize: 50, marginTop: 10 }}>{seed.name}</div>
      </div>
      <Caption delay={60} text={caption} />
    </AbsoluteFill>
  );
};

/* ---------- scenes ---------- */

const Hook = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Bg />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 420, gap: 30 }}>
        <div style={{ transform: `translateY(${Math.sin(frame / 6) * 12}px) scale(${sp(frame, 0, 9)})` }}>
          <Trophy size={260} />
        </div>
        <Title size={100} delay={8}>Sorteo</Title>
        <Title size={140} delay={14} color={GOLD}>Champions</Title>
        <Title size={120} delay={20} color={PINK}>Femenina</Title>
        <div style={{ marginTop: 20 }}>
          <Title size={64} delay={30}>Play-off y cuartos</Title>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Format = () => {
  const frame = useCurrentFrame();
  const seeds = [T.lyon, T.bayern, T.chelsea, T.barca];
  const others = [T.madrid, T.city, T.arsenal, T.juve, T.psg, T.parisfc, T.benfica, T.roma];
  return (
    <AbsoluteFill>
      <Bg />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 330, gap: 40 }}>
        <Title size={80} color={GOLD}>Directos a cuartos</Title>
        <div style={{ display: "flex", gap: 20 }}>
          {seeds.map((t, i) => (
            <div key={t.name} style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${sp(frame, 8 + i * 8, 9)})` }}>
              <Shield team={t} size={200} />
              <div style={{ fontFamily: FONT, color: "white", fontSize: 38 }}>{t.name}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 50 }}>
          <Title size={80} delay={50} color={PINK}>A play-off</Title>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", width: 900, justifyContent: "center", gap: 16 }}>
          {others.map((t, i) => (
            <div key={t.name} style={{ transform: `scale(${sp(frame, 60 + i * 5, 10)})` }}>
              <Shield team={t} size={180} />
            </div>
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Playoffs = () => (
  <AbsoluteFill>
    <Bg />
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 330, gap: 40 }}>
      <Title size={100} color={PINK}>Play-off</Title>
      <Row a={T.roma} b={T.madrid} delay={15} dir={-1} highlight />
      <Row a={T.benfica} b={T.city} delay={45} dir={1} />
      <Row a={T.psg} b={T.arsenal} delay={75} dir={-1} />
      <Row a={T.parisfc} b={T.juve} delay={105} dir={1} />
    </AbsoluteFill>
    <Caption delay={130} text="Ida y vuelta: 3-4 y 10-11 de febrero." />
  </AbsoluteFill>
);

const Rest = () => {
  const frame = useCurrentFrame();
  const items: [Team, Team, Team][] = [
    [T.bayern, T.psg, T.arsenal],
    [T.lyon, T.parisfc, T.juve],
  ];
  return (
    <AbsoluteFill>
      <Bg />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 380, gap: 90 }}>
        <Title size={96} color={GOLD}>Los otros cruces</Title>
        {items.map(([seed, a, b], i) => {
          const s = sp(frame, 15 + i * 30, 11);
          return (
            <div key={seed.name} style={{ display: "flex", alignItems: "center", gap: 24, transform: `translateY(${(1 - s) * 400}px)`, opacity: s }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <Shield team={seed} size={220} />
                <div style={{ fontFamily: FONT, color: "white", fontSize: 46 }}>{seed.name}</div>
              </div>
              <div style={{ fontFamily: FONT, color: GOLD, fontSize: 64 }}>VS</div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, background: "rgba(255,255,255,0.08)", border: `4px dashed ${GOLD}`, borderRadius: 30, padding: 16 }}>
                <Shield team={a} size={150} />
                <div style={{ fontFamily: FONT, color: "white", fontSize: 40 }}>o</div>
                <Shield team={b} size={150} />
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
  const cards = [
    { top: "FEBRERO", big: "PO", sub: "Play-off" },
    { top: "MARZO", big: "1/4", sub: "Cuartos" },
    { top: "29 MAYO", big: "🏆", sub: "Final · Varsovia" },
  ];
  return (
    <AbsoluteFill>
      <Bg />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 380, gap: 50 }}>
        <Title size={100}>El camino</Title>
        {cards.map((c, i) => {
          const s = sp(frame, 12 + i * 22, 10);
          const last = i === 2;
          return (
            <div
              key={c.top}
              style={{
                width: 820,
                display: "flex",
                alignItems: "center",
                gap: 30,
                borderRadius: 30,
                overflow: "hidden",
                background: "white",
                transform: `scale(${s}) rotate(${(i - 1) * 2}deg)`,
                boxShadow: last ? `0 0 60px ${GOLD}` : "0 20px 40px rgba(0,0,0,0.5)",
              }}
            >
              <div style={{ background: last ? GOLD : PINK, color: NAVY, fontFamily: FONT, fontSize: 52, padding: "34px 26px", width: 280, textAlign: "center" }}>{c.top}</div>
              <div style={{ fontFamily: FONT, fontSize: 64, color: NAVY, width: 130, textAlign: "center" }}>{c.big}</div>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, color: NAVY }}>{c.sub}</div>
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
      <Bg />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 40 }}>
        <Title size={110}>¿Quién se</Title>
        <Title size={130} delay={8} color={GOLD}>lleva la</Title>
        <Title size={140} delay={14} color={PINK}>Champions?</Title>
        <div style={{ transform: `scale(${pulse})`, marginTop: 30 }}>
          <Title size={72} delay={22}>Comenta 👇</Title>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const COMPONENTS: Record<string, React.FC> = {
  hook: Hook,
  format: Format,
  playoffs: Playoffs,
  barca: () => (
    <Bracket seed={T.barca} p1={T.benfica} p2={T.city} label="El camino del Barça" hot caption="El Barça espera al ganador del Benfica–City. ¡Posible Barça–City en cuartos!" />
  ),
  madrid: () => (
    <Bracket seed={T.chelsea} p1={T.roma} p2={T.madrid} label="Si pasa el Madrid…" caption="Si el Real Madrid supera a la Roma, se cruzaría con el Chelsea." />
  ),
  rest: Rest,
  dates: Dates,
  outro: Outro,
};

export const SorteoChampionsFem: React.FC<Props> = ({ durs, voice }) => {
  const frame = useCurrentFrame();
  const total = durs.reduce((a, b) => a + b, 0);
  let from = 0;
  const progress = interpolate(frame, [0, total], [0, 100]);
  return (
    <AbsoluteFill style={{ backgroundColor: NAVY }}>
      {SCENES.map((s, i) => {
        const C = COMPONENTS[s.id];
        const el = (
          <Sequence key={s.id} from={from} durationInFrames={durs[i]} premountFor={15}>
            <C />
            {voice[i] ? <Audio src={staticFile(`vo-champions/${s.id}.mp3`)} /> : null}
          </Sequence>
        );
        from += durs[i];
        return el;
      })}
      <div style={{ position: "absolute", top: 0, left: 0, height: 14, width: `${progress}%`, background: PINK }} />
    </AbsoluteFill>
  );
};
