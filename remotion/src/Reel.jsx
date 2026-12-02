import React from 'react';
import {
  AbsoluteFill, Audio, Img, Sequence, interpolate, random, spring,
  staticFile, useCurrentFrame, useVideoConfig, Easing,
} from 'remotion';
import { loadFont as loadPoppins } from '@remotion/google-fonts/Poppins';
import { loadFont as loadLora } from '@remotion/google-fonts/Lora';

const { fontFamily: POP } = loadPoppins('normal', { weights: ['400', '500', '700', '800'], subsets: ['latin', 'latin-ext'] });
const { fontFamily: LORA } = loadLora('normal', { weights: ['500', '600', '700'], subsets: ['latin', 'latin-ext'] });

const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

/* ---------- fundo vivo ---------- */
const Background = ({ theme }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const ang = frame * 0.25;
  const pulse = 0.55 + 0.1 * Math.sin(frame / 40);
  const N = 46;
  return (
    <AbsoluteFill style={{ background: rgb(theme.bg2) }}>
      <AbsoluteFill style={{
        background: `radial-gradient(ellipse 85% 60% at 50% 42%, ${rgb(theme.bg1, 1)} 0%, ${rgb(theme.bg2, 1)} 75%)`,
      }} />
      <AbsoluteFill style={{
        background: `conic-gradient(from ${ang}deg at 50% 45%, transparent 0deg, ${rgb(theme.accent, 0.10)} 40deg, transparent 90deg, transparent 180deg, ${rgb(theme.accent, 0.08)} 230deg, transparent 290deg)`,
        opacity: pulse, filter: 'blur(40px)',
      }} />
      {new Array(N).fill(0).map((_, i) => {
        const speed = 0.6 + random(`s${i}`) * 1.6;
        const size = 3 + random(`z${i}`) * 9;
        const x0 = random(`x${i}`) * width;
        const y = height + 60 - ((frame * speed + random(`y${i}`) * height * 1.3) % (height + 160));
        const x = x0 + Math.sin((frame + i * 37) / (30 + random(`w${i}`) * 40)) * 40;
        const op = interpolate(y, [0, height * 0.25, height * 0.8, height], [0, 0.85, 0.85, 0], clamp) * (0.35 + random(`o${i}`) * 0.65);
        return <div key={i} style={{
          position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%',
          background: `radial-gradient(circle, #fff 0%, ${rgb(theme.accent, 1)} 45%, ${rgb(theme.accent, 0)} 75%)`, boxShadow: `0 0 ${size * 4}px ${size}px ${rgb(theme.accent, 0.75)}`, opacity: Math.min(1, op * 1.6),
        }} />;
      })}
      <AbsoluteFill style={{ boxShadow: 'inset 0 0 260px 80px rgba(0,0,0,0.85)' }} />
      <AbsoluteFill style={{ border: `2px solid ${rgb(theme.accent, 0.55)}`, margin: 44, borderRadius: 6 }} />
    </AbsoluteFill>
  );
};

/* ---------- topo: selo, título, barra de progresso ---------- */
const Header = ({ tag, title, theme }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 200 } });
  const prog = frame / durationInFrames;
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 0, left: 0, height: 10, width: `${prog * 100}%`, background: rgb(theme.accent), boxShadow: `0 0 18px ${rgb(theme.accent)}` }} />
      <div style={{ position: 'absolute', top: 112, width: '100%', textAlign: 'center', opacity: s, transform: `translateY(${(1 - s) * -30}px)` }}>
        <div style={{ fontFamily: POP, fontWeight: 600, fontSize: 30, letterSpacing: 10, color: rgb(theme.accent) }}>{tag}</div>
        <div style={{ margin: '18px auto 0', width: 120 * s, height: 3, background: rgb(theme.accent) }} />
        <div style={{ fontFamily: LORA, fontWeight: 600, fontSize: 46, color: '#F2E8D5', marginTop: 18 }}>{title}</div>
      </div>
      <div style={{ position: 'absolute', bottom: 70, width: '100%', textAlign: 'center', fontFamily: POP, fontSize: 26, color: 'rgba(240,225,200,0.6)', letterSpacing: 2 }}>@culturadeterreiro.br</div>
    </AbsoluteFill>
  );
};

/* ---------- cena de texto ---------- */
const TextScene = ({ sc, theme, len }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lines = sc.big.split('\n');
  const out = interpolate(frame, [len - 9, len], [1, 0], clamp);
  const size = sc.size || 120;
  const ring = spring({ frame, fps, config: { damping: 30, stiffness: 60 } });
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', top: -120, opacity: out, filter: `blur(${(1 - out) * 10}px)` }}>
      <svg width="900" height="900" viewBox="0 0 900 900" style={{ position: 'absolute', opacity: 0.32 * ring, scale: `${0.7 + 0.3 * ring}` }}>
        <g style={{ transformOrigin: '450px 450px', rotate: `${frame * 0.35}deg` }}>
          <circle cx="450" cy="450" r="400" fill="none" stroke={rgb(theme.accent)} strokeWidth="3" strokeDasharray="6 18" />
          {[0, 90, 180, 270].map((a) => (
            <circle key={a} cx={450 + 400 * Math.cos((a * Math.PI) / 180)} cy={450 + 400 * Math.sin((a * Math.PI) / 180)} r="9" fill={rgb(theme.accent)} />
          ))}
        </g>
        <g style={{ transformOrigin: '450px 450px', rotate: `${-frame * 0.5}deg` }}>
          <circle cx="450" cy="450" r="330" fill="none" stroke={rgb(theme.accent)} strokeWidth="2" strokeDasharray={`${2 * Math.PI * 330 * ring} 4000`} />
          <path d="M450 150 L450 750 M150 450 L750 450" stroke={rgb(theme.accent)} strokeWidth="1.5" opacity="0.5" />
        </g>
      </svg>
      <div style={{ textAlign: 'center', padding: '0 90px', scale: `${interpolate(frame, [0, len], [1, 1.05], clamp)}` }}>
        {lines.map((ln, i) => {
          const s = spring({ frame: frame - i * 5, fps, config: { damping: 13, stiffness: 120, mass: 0.8 } });
          return (
            <div key={i} style={{
              fontFamily: LORA, fontWeight: 600, fontSize: size, lineHeight: 1.12, color: '#F7EEDC',
              transform: `translateY(${(1 - s) * 60}px) scale(${0.85 + 0.15 * s})`,
              opacity: Math.min(1, s * 1.4), filter: `blur(${Math.max(0, (1 - s) * 14)}px)`,
              textShadow: `0 6px 40px ${rgb(theme.accent, 0.45)}`,
            }}>{ln}</div>
          );
        })}
        {sc.small ? (() => {
          const s2 = spring({ frame: frame - 10 - lines.length * 4, fps, config: { damping: 200 } });
          return (
            <div style={{ marginTop: 36 }}>
              <div style={{ margin: '0 auto', width: 140 * s2, height: 4, background: rgb(theme.accent), boxShadow: `0 0 14px ${rgb(theme.accent)}` }} />
              {sc.small.split('\n').map((l, j) => (
                <div key={j} style={{ fontFamily: POP, fontWeight: 600, fontSize: 46, color: rgb(theme.accent), marginTop: j ? 6 : 28, opacity: s2, transform: `translateY(${(1 - s2) * 20}px)` }}>{l}</div>
              ))}
            </div>
          );
        })() : null}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- cena de cartas ---------- */
const CardScene = ({ sc, theme, len }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = sc.cards.length;
  const out = interpolate(frame, [len - 9, len], [1, 0], clamp);
  const cardH = n === 1 ? 980 : n === 2 ? 720 : 560;
  const kb = interpolate(frame, [0, len], [1, 1.07], clamp);
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', top: -110, opacity: out, perspective: 1600 }}>
      <div style={{ display: 'flex', gap: 34, alignItems: 'center', transform: `scale(${kb})` }}>
        {sc.cards.map((c, i) => {
          const s = spring({ frame: frame - i * 6, fps, config: { damping: 14, stiffness: 90 } });
          const wob = Math.sin((frame + i * 20) / 45) * 5;
          return (
            <div key={i} style={{
              height: cardH, transform: `rotateY(${(1 - s) * 80 + wob}deg) rotateZ(${(i - (n - 1) / 2) * 4 * s}deg) translateY(${(1 - s) * 80}px)`,
              opacity: s, borderRadius: 14, overflow: 'hidden', border: `4px solid ${rgb(theme.accent)}`,
              boxShadow: `0 30px 80px rgba(0,0,0,0.8), 0 0 50px ${rgb(theme.accent, 0.35)}`,
            }}>
              <Img src={staticFile('cartas/' + c)} style={{ height: '100%', display: 'block', transform: sc.rot ? 'rotate(180deg)' : undefined }} />
            </div>
          );
        })}
      </div>
      {sc.label ? (() => {
        const s2 = spring({ frame: frame - 14, fps, config: { damping: 200 } });
        return <div style={{ position: 'absolute', top: 960 + cardH / 2 + 40, width: '100%', textAlign: 'center', fontFamily: POP, fontWeight: 600, fontSize: 38, color: rgb(theme.accent), opacity: s2, transform: `translateY(${(1 - s2) * 20}px)` }}>{sc.label}</div>;
      })() : null}
    </AbsoluteFill>
  );
};

/* ---------- cena com imagem (Ken Burns + texto por cima) ---------- */
const ImageScene = ({ sc, theme, len, idx }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inn = spring({ frame, fps, config: { damping: 200 } });
  const out = interpolate(frame, [len - 9, len], [1, 0], clamp);
  const dir = idx % 2 ? 1 : -1;
  const kb = interpolate(frame, [0, len], [1.06, 1.18], clamp);
  const dx = interpolate(frame, [0, len], [0, 40 * dir], clamp);
  const lines = (sc.big || '').split('\n').filter(Boolean);
  const size = Math.round((sc.size || 120) * 0.88);
  return (
    <AbsoluteFill style={{ opacity: Math.min(inn, out) }}>
      <AbsoluteFill style={{ overflow: 'hidden' }}>
        <Img src={staticFile('img/' + sc.img)} style={{
          width: '100%', height: '100%', objectFit: 'cover',
          transform: `scale(${kb}) translateX(${dx}px)`, filter: `blur(${(1 - inn) * 12}px) saturate(1.05) contrast(1.05)`,
        }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.25) 28%, rgba(0,0,0,0.35) 55%, rgba(0,0,0,0.9) 100%)` }} />
      <AbsoluteFill style={{ background: rgb(theme.bg1, 0.28), mixBlendMode: 'multiply' }} />
      {/* color grade cinematográfico: realce na cor do tema nas altas luzes */}
      <AbsoluteFill style={{ background: `linear-gradient(160deg, ${rgb(theme.accent, 0.22)} 0%, transparent 45%, ${rgb(theme.accent, 0.12)} 100%)`, mixBlendMode: 'soft-light' }} />
      {/* luz vazando que atravessa a cena */}
      <AbsoluteFill style={{
        background: `linear-gradient(115deg, transparent 30%, ${rgb(theme.accent, 0.18)} 45%, rgba(255,240,210,0.10) 50%, transparent 62%)`,
        transform: `translateX(${interpolate(frame, [0, len], [-700, 700], clamp)}px)`, mixBlendMode: 'screen',
      }} />
      {/* vinheta */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 75% 65% at 50% 45%, transparent 55%, rgba(0,0,0,0.65) 100%)' }} />
      {/* grão de filme animado */}
      <AbsoluteFill style={{ opacity: 0.09, mixBlendMode: 'overlay' }}>
        <svg width="100%" height="100%"><filter id={`g${idx}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={idx} /></filter><rect width="100%" height="100%" filter={`url(#g${idx})`} /></svg>
      </AbsoluteFill>
      {/* moldura fina na cor do tema, igual às cenas de texto */}
      <AbsoluteFill style={{ border: `2px solid ${rgb(theme.accent, 0.6)}`, margin: 44, borderRadius: 6, boxShadow: `inset 0 0 40px ${rgb(theme.accent, 0.15)}` }} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', top: -200 }}>
        <div style={{ textAlign: 'center', padding: '0 80px' }}>
          {lines.map((ln, i) => {
            const s = spring({ frame: frame - 4 - i * 5, fps, config: { damping: 13, stiffness: 120, mass: 0.8 } });
            return (
              <div key={i} style={{
                fontFamily: LORA, fontWeight: 700, fontSize: size, lineHeight: 1.1, color: '#FFF7E8',
                transform: `translateY(${(1 - s) * 50}px)`, opacity: Math.min(1, s * 1.4),
                textShadow: '0 4px 30px rgba(0,0,0,0.95), 0 0 60px rgba(0,0,0,0.8)',
              }}>{ln}</div>
            );
          })}
          {sc.small ? (() => {
            const s2 = spring({ frame: frame - 10 - lines.length * 4, fps, config: { damping: 200 } });
            return (
              <div style={{ marginTop: 28 }}>
                <div style={{ margin: '0 auto', width: 140 * s2, height: 4, background: rgb(theme.accent), boxShadow: `0 0 14px ${rgb(theme.accent)}` }} />
                <div style={{ fontFamily: POP, fontWeight: 700, fontSize: 44, color: rgb(theme.accent), marginTop: 24, opacity: s2, textShadow: '0 3px 18px rgba(0,0,0,0.95)' }}>{sc.small}</div>
              </div>
            );
          })() : null}
        </div>
      </AbsoluteFill>
      {sc.credit ? <div style={{ position: 'absolute', bottom: 118, width: '100%', textAlign: 'center', fontFamily: POP, fontSize: 19, color: 'rgba(255,255,255,0.55)', padding: '0 120px' }}>{sc.credit}</div> : null}
    </AbsoluteFill>
  );
};

/* ---------- legenda palavra por palavra ---------- */
const Captions = ({ chunks, theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const ch = chunks.find((c) => t >= c.start && t < c.end);
  if (!ch) return null;
  const cf = Math.round((t - ch.start) * fps);
  const pop = spring({ frame: cf, fps, config: { damping: 12, stiffness: 200 } });
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 300 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', columnGap: 44, rowGap: 6, maxWidth: 960, transform: `scale(${0.8 + 0.2 * pop})`, opacity: Math.min(1, pop * 1.5) }}>
        {ch.words.map((w, i) => {
          const active = t >= w.t && t < (ch.words[i + 1] ? ch.words[i + 1].t : ch.end);
          const said = t >= w.t;
          const ws = spring({ frame: Math.round((t - w.t) * fps), fps, config: { damping: 10, stiffness: 260 } });
          return (
            <span key={i} style={{
              display: 'inline-block', fontFamily: POP, fontWeight: 800, fontSize: 80, textTransform: 'uppercase',
              color: active ? rgb(theme.accent) : said ? '#FFFFFF' : 'rgba(255,255,255,0.55)',
              transform: active ? `scale(${1 + 0.06 * ws}) translateY(${-8 * ws}px)` : 'scale(1)',
              WebkitTextStroke: '10px rgba(0,0,0,0.95)', paintOrder: 'stroke fill',
              textShadow: active ? `0 0 30px ${rgb(theme.accent, 0.8)}` : '0 6px 18px rgba(0,0,0,0.8)',
            }}>{w.w}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- final ---------- */
const EndCard = ({ theme }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 14 } });
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 150 }}>
      <div style={{ fontFamily: POP, fontWeight: 700, fontSize: 34, color: '#111', background: rgb(theme.accent), padding: '14px 34px', borderRadius: 50, transform: `scale(${s})`, boxShadow: `0 0 40px ${rgb(theme.accent, 0.7)}` }}>
        SEGUE PRA MAIS · @culturadeterreiro.br
      </div>
    </AbsoluteFill>
  );
};

export const Reel = ({ audio, title, tag, theme, duration, chunks, scenes }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const frame = useCurrentFrame();
  const hook = interpolate(frame, [0, 12], [1.12, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const fadeIn = interpolate(frame, [0, 8], [0, 1], clamp);
  const fadeOut = interpolate(frame, [durationInFrames - 12, durationInFrames], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: Math.min(fadeIn, fadeOut) }}>
      <Background theme={theme} />
      <AbsoluteFill style={{ transform: `scale(${hook})` }}>
        {scenes.map((sc, i) => {
          const from = Math.round(sc.start * fps);
          const to = i + 1 < scenes.length ? Math.round(scenes[i + 1].start * fps) : durationInFrames;
          const len = to - from + 6;
          return (
            <Sequence key={i} from={from} durationInFrames={len} layout="none">
              {sc.cards ? <CardScene sc={sc} theme={theme} len={len} /> : sc.img ? <ImageScene sc={sc} theme={theme} len={len} idx={i} /> : <TextScene sc={sc} theme={theme} len={len} />}
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <Header tag={tag} title={title} theme={theme} />
      <Captions chunks={chunks} theme={theme} />
      <Sequence from={Math.max(0, durationInFrames - Math.round(2.6 * fps))} layout="none">
        <EndCard theme={theme} />
      </Sequence>
      <Audio src={staticFile(audio)} />
    </AbsoluteFill>
  );
};
