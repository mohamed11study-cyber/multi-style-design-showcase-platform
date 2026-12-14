"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Play, Pause, SkipBack, SkipForward, Volume2, Waves, SlidersHorizontal, Sparkles } from "lucide-react";

type Track = {
  name: string;
  artist: string;
  bpm: number;
  wave: OscillatorType;
  chords: number[][];
  arp: number[];
  colors: [string, string, string];
};

const TRACKS: Track[] = [
  {
    name: "Aurora Drift",
    artist: "Synthetic Dawn",
    bpm: 72,
    wave: "triangle",
    chords: [
      [57, 60, 64, 71],
      [53, 57, 60, 67],
      [48, 55, 59, 64],
      [55, 59, 62, 69],
    ],
    arp: [0, 1, 2, 3, 2, 1, 3, 2],
    colors: ["#7dd3fc", "#a78bfa", "#f0abfc"],
  },
  {
    name: "Glass Garden",
    artist: "Prism Atlas",
    bpm: 92,
    wave: "sine",
    chords: [
      [50, 54, 57, 64],
      [47, 50, 54, 61],
      [43, 47, 50, 57],
      [45, 49, 52, 59],
    ],
    arp: [0, 2, 1, 3, 0, 3, 2, 1],
    colors: ["#6ee7b7", "#67e8f9", "#c4b5fd"],
  },
  {
    name: "Neon Rain",
    artist: "Violet Static",
    bpm: 104,
    wave: "sawtooth",
    chords: [
      [52, 55, 59, 66],
      [48, 52, 55, 62],
      [45, 48, 52, 59],
      [47, 51, 54, 61],
    ],
    arp: [0, 3, 1, 3, 2, 3, 1, 2],
    colors: ["#f472b6", "#fb7185", "#818cf8"],
  },
  {
    name: "Deep Orbit",
    artist: "Low Gravity",
    bpm: 60,
    wave: "sine",
    chords: [
      [45, 52, 57, 60],
      [41, 48, 53, 57],
      [43, 50, 55, 59],
      [40, 47, 52, 56],
    ],
    arp: [3, 2, 1, 0, 1, 2, 3, 2],
    colors: ["#38bdf8", "#6366f1", "#22d3ee"],
  },
];

const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
const STEPS_PER_CHORD = 16;

class Engine {
  ctx: AudioContext;
  bus: GainNode;
  filter: BiquadFilterNode;
  master: GainNode;
  delay: DelayNode;
  feedback: GainNode;
  wet: GainNode;
  analyser: AnalyserNode;
  track: Track;
  step = 0;
  nextTime = 0;
  timer: ReturnType<typeof setInterval> | null = null;

  constructor(track: Track) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AC();
    this.track = track;
    this.bus = this.ctx.createGain();
    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = "lowpass";
    this.filter.frequency.value = 3200;
    this.filter.Q.value = 0.8;
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.6;
    this.delay = this.ctx.createDelay(1.5);
    this.delay.delayTime.value = 0.42;
    this.feedback = this.ctx.createGain();
    this.feedback.gain.value = 0.42;
    this.wet = this.ctx.createGain();
    this.wet.gain.value = 0.35;
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 128;
    this.analyser.smoothingTimeConstant = 0.82;

    this.bus.connect(this.filter);
    this.filter.connect(this.master);
    this.filter.connect(this.delay);
    this.delay.connect(this.feedback);
    this.feedback.connect(this.delay);
    this.delay.connect(this.wet);
    this.wet.connect(this.master);
    this.master.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);
  }

  get stepDur() {
    return 60 / this.track.bpm / 2;
  }

  get loopSteps() {
    return STEPS_PER_CHORD * this.track.chords.length;
  }

  note(freq: number, t: number, dur: number, type: OscillatorType, vol: number, attack: number) {
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(this.bus);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  playStep(step: number, t: number) {
    const tr = this.track;
    const chord = tr.chords[Math.floor(step / STEPS_PER_CHORD) % tr.chords.length];
    const local = step % STEPS_PER_CHORD;
    const d = this.stepDur;
    if (local === 0) {
      chord.forEach((m) => this.note(hz(m), t, d * STEPS_PER_CHORD * 0.98, tr.wave === "sawtooth" ? "triangle" : tr.wave, 0.07, 1.2));
      this.note(hz(chord[0] - 12), t, d * 8, "sine", 0.22, 0.05);
    }
    if (local === 8) this.note(hz(chord[0] - 12), t, d * 7, "sine", 0.16, 0.05);
    const idx = tr.arp[local % tr.arp.length];
    this.note(hz(chord[idx] + 12), t, d * 1.8, tr.wave === "sawtooth" ? "square" : "triangle", 0.09, 0.01);
    if (local % 4 === 2) this.note(hz(chord[(idx + 2) % 4] + 24), t, d * 1.2, "sine", 0.04, 0.01);
  }

  schedule = () => {
    while (this.nextTime < this.ctx.currentTime + 0.18) {
      this.playStep(this.step, this.nextTime);
      this.nextTime += this.stepDur;
      this.step++;
    }
  };

  async play() {
    await this.ctx.resume();
    if (this.timer) return;
    this.nextTime = this.ctx.currentTime + 0.06;
    this.timer = setInterval(this.schedule, 30);
  }

  pause() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.ctx.suspend();
  }

  async setTrack(track: Track, playing: boolean) {
    this.track = track;
    this.step = 0;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (playing) await this.play();
  }

  dispose() {
    if (this.timer) clearInterval(this.timer);
    this.ctx.close().catch(() => undefined);
  }
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export default function Glass() {
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.6);
  const [tone, setTone] = useState(0.6);
  const [space, setSpace] = useState(0.35);
  const [loopPos, setLoopPos] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  const engineRef = useRef<Engine | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const idxRef = useRef(0);
  const playingRef = useRef(false);
  const track = TRACKS[idx];

  const ensure = useCallback(() => {
    if (!engineRef.current) engineRef.current = new Engine(TRACKS[idxRef.current]);
    return engineRef.current;
  }, []);

  const toggle = async () => {
    const e = ensure();
    if (playingRef.current) {
      e.pause();
      playingRef.current = false;
      setPlaying(false);
    } else {
      await e.play();
      playingRef.current = true;
      setPlaying(true);
    }
  };

  const select = async (i: number) => {
    const n = (i + TRACKS.length) % TRACKS.length;
    idxRef.current = n;
    setIdx(n);
    setElapsed(0);
    const e = ensure();
    await e.setTrack(TRACKS[n], true);
    playingRef.current = true;
    setPlaying(true);
  };

  useEffect(() => {
    const e = engineRef.current;
    if (!e) return;
    e.master.gain.setTargetAtTime(volume, e.ctx.currentTime, 0.05);
  }, [volume, playing]);

  useEffect(() => {
    const e = engineRef.current;
    if (!e) return;
    e.filter.frequency.setTargetAtTime(300 + Math.pow(tone, 2) * 7000, e.ctx.currentTime, 0.05);
  }, [tone, playing]);

  useEffect(() => {
    const e = engineRef.current;
    if (!e) return;
    e.wet.gain.setTargetAtTime(space * 0.9, e.ctx.currentTime, 0.05);
    e.feedback.gain.setTargetAtTime(0.2 + space * 0.5, e.ctx.currentTime, 0.05);
  }, [space, playing]);

  // visualizer + progress
  useEffect(() => {
    let raf = 0;
    const canvas = canvasRef.current;
    const g = canvas?.getContext("2d");
    const data = new Uint8Array(64);
    const draw = () => {
      raf = requestAnimationFrame(draw);
      if (!canvas || !g) return;
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      const e = engineRef.current;
      if (e) e.analyser.getByteFrequencyData(data);
      else data.fill(0);
      const bars = 32;
      const bw = w / bars;
      const [c1, c2] = TRACKS[idxRef.current].colors;
      const grad = g.createLinearGradient(0, h, 0, 0);
      grad.addColorStop(0, c1);
      grad.addColorStop(1, c2);
      g.fillStyle = grad;
      for (let i = 0; i < bars; i++) {
        const v = (data[i] / 255) ** 1.4;
        const bh = Math.max(3, v * h);
        g.globalAlpha = 0.35 + v * 0.65;
        g.beginPath();
        g.roundRect(i * bw + 2, h - bh, bw - 4, bh, 4);
        g.fill();
      }
      g.globalAlpha = 1;
      if (e && playingRef.current) {
        setLoopPos((e.step % e.loopSteps) / e.loopSteps);
        setElapsed(e.step * e.stepDur);
      }
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(
    () => () => {
      engineRef.current?.dispose();
      engineRef.current = null;
    },
    [],
  );

  // 3D tilt
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 120, damping: 18 });
  const sy = useSpring(my, { stiffness: 120, damping: 18 });
  const rotY = useTransform(sx, [-0.5, 0.5], [-14, 14]);
  const rotX = useTransform(sy, [-0.5, 0.5], [12, -12]);
  const orbX = useTransform(sx, [-0.5, 0.5], [-40, 40]);
  const orbY = useTransform(sy, [-0.5, 0.5], [-30, 30]);
  const glareX = useTransform(sx, [-0.5, 0.5], ["20%", "80%"]);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const glass = "border border-white/15 bg-white/[0.07] shadow-[0_8px_40px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-2xl";

  return (
    <div
      className="glz relative min-h-full overflow-hidden text-white"
      style={{ fontFamily: "'Inter', sans-serif", background: "radial-gradient(120% 90% at 20% 0%, #2a1b6e 0%, #130d33 45%, #07061a 100%)" }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <style>{`
        .glz .spin-slow { animation: glz-spin 18s linear infinite; }
        .glz .spin-slow.paused { animation-play-state: paused; }
        @keyframes glz-spin { to { transform: rotate(360deg); } }
        .glz input[type=range] { -webkit-appearance:none; appearance:none; height:6px; border-radius:99px; background: rgba(255,255,255,.18); outline:none; width:100%; }
        .glz input[type=range]::-webkit-slider-thumb { -webkit-appearance:none; width:18px; height:18px; border-radius:50%; background:#fff; box-shadow:0 0 0 4px rgba(255,255,255,.2), 0 4px 12px rgba(0,0,0,.4); cursor:pointer; }
        .glz input[type=range]::-moz-range-thumb { width:18px; height:18px; border:none; border-radius:50%; background:#fff; box-shadow:0 0 0 4px rgba(255,255,255,.2); cursor:pointer; }
      `}</style>

      {/* ambient orbs */}
      <motion.div style={{ x: orbX, y: orbY, background: track.colors[0] }} className="pointer-events-none absolute -left-20 top-10 h-96 w-96 rounded-full opacity-40 blur-[110px] transition-colors duration-1000" />
      <motion.div style={{ x: useTransform(orbX, (v) => -v), y: useTransform(orbY, (v) => -v), background: track.colors[1] }} className="pointer-events-none absolute -right-24 top-1/3 h-[28rem] w-[28rem] rounded-full opacity-40 blur-[120px] transition-colors duration-1000" />
      <motion.div style={{ background: track.colors[2] }} animate={{ scale: [1, 1.25, 1], opacity: [0.2, 0.35, 0.2] }} transition={{ duration: 9, repeat: Infinity }} className="pointer-events-none absolute bottom-0 left-1/3 h-80 w-80 rounded-full blur-[110px]" />

      {/* nav */}
      <nav className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 pt-6">
        <div className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <span className={`grid h-9 w-9 place-items-center rounded-xl ${glass}`}>
            <Sparkles size={16} />
          </span>
          Halo<span className="font-light opacity-60">Space</span>
        </div>
        <div className={`hidden items-center gap-1 rounded-full p-1 text-sm md:flex ${glass}`}>
          {["Listen", "Library", "Spatial", "Radio"].map((l, i) => (
            <span key={l} className={`rounded-full px-4 py-1.5 ${i === 0 ? "bg-white/20" : "text-white/60 hover:text-white"}`}>
              {l}
            </span>
          ))}
        </div>
        <div className={`rounded-full px-4 py-1.5 text-xs text-white/70 ${glass}`}>
          <span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-emerald-300" />
          Generative engine
        </div>
      </nav>

      <main className="relative z-10 mx-auto grid max-w-6xl gap-10 px-5 py-10 lg:grid-cols-[1.1fr_1fr] lg:py-16">
        {/* left: hero + player */}
        <div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-[clamp(2.4rem,6vw,4.6rem)] font-semibold leading-[1.02] tracking-tight"
          >
            Sound, <span className="bg-gradient-to-r from-sky-200 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">suspended</span>
            <br /> in glass.
          </motion.h1>
          <p className="mt-4 max-w-md text-white/60">
            Every note is synthesized live in your browser. Pick a world, shape its tone and space, and watch the light follow the sound.
          </p>

          <div className="mt-10" style={{ perspective: 1200 }}>
            <motion.div style={{ rotateX: rotX, rotateY: rotY, transformStyle: "preserve-3d" }} className={`relative rounded-[2rem] p-6 md:p-8 ${glass}`}>
              <motion.div
                className="pointer-events-none absolute inset-0 rounded-[2rem] opacity-60"
                style={{ background: useTransform(glareX, (x) => `radial-gradient(circle at ${x} 0%, rgba(255,255,255,0.22), transparent 55%)`) }}
              />
              <div className="flex items-center gap-6" style={{ transform: "translateZ(40px)", transformStyle: "preserve-3d" }}>
                <div className="relative h-28 w-28 shrink-0 md:h-36 md:w-36" style={{ transform: "translateZ(30px)" }}>
                  <div
                    className={`spin-slow absolute inset-0 rounded-full ${playing ? "" : "paused"}`}
                    style={{
                      background: `conic-gradient(from 0deg, ${track.colors[0]}, ${track.colors[1]}, ${track.colors[2]}, ${track.colors[0]})`,
                      boxShadow: `0 20px 60px ${track.colors[1]}66`,
                    }}
                  />
                  <div className="absolute inset-[22%] rounded-full border border-white/30 bg-[#0f0a2a]/70 backdrop-blur-md" />
                  <div className="absolute inset-[44%] rounded-full bg-white/80" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs uppercase tracking-[0.2em] text-white/50">Now playing</div>
                  <div className="mt-1 truncate text-2xl font-semibold md:text-3xl">{track.name}</div>
                  <div className="text-white/60">{track.artist}</div>
                  <div className="mt-2 text-xs text-white/40">
                    {track.bpm} BPM · {track.wave}
                  </div>
                </div>
              </div>

              <canvas ref={canvasRef} className="mt-6 h-24 w-full" style={{ transform: "translateZ(20px)" }} />

              <div className="mt-4" style={{ transform: "translateZ(30px)" }}>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
                  <div className="h-full rounded-full" style={{ width: `${loopPos * 100}%`, background: `linear-gradient(90deg, ${track.colors[0]}, ${track.colors[2]})` }} />
                </div>
                <div className="mt-2 flex justify-between text-xs tabular-nums text-white/50">
                  <span>{fmt(elapsed)}</span>
                  <span>∞ loop</span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-center gap-5" style={{ transform: "translateZ(50px)" }}>
                <button onClick={() => select(idx - 1)} className="grid h-12 w-12 place-items-center rounded-full border border-white/15 bg-white/10 transition hover:scale-110 hover:bg-white/20 active:scale-95" aria-label="Previous">
                  <SkipBack size={18} />
                </button>
                <button
                  onClick={toggle}
                  className="grid h-[72px] w-[72px] place-items-center rounded-full text-[#120c33] shadow-[0_10px_40px_rgba(255,255,255,0.35)] transition hover:scale-105 active:scale-95"
                  style={{ background: "linear-gradient(145deg,#fff,#d6ccff)" }}
                  aria-label={playing ? "Pause" : "Play"}
                >
                  {playing ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" className="ml-1" />}
                </button>
                <button onClick={() => select(idx + 1)} className="grid h-12 w-12 place-items-center rounded-full border border-white/15 bg-white/10 transition hover:scale-110 hover:bg-white/20 active:scale-95" aria-label="Next">
                  <SkipForward size={18} />
                </button>
              </div>
            </motion.div>
          </div>
        </div>

        {/* right */}
        <div className="space-y-6">
          <div className={`rounded-[1.75rem] p-5 ${glass}`}>
            <div className="mb-3 flex items-center justify-between text-sm text-white/60">
              <span>Worlds</span>
              <span>{TRACKS.length} scenes</span>
            </div>
            <ul className="space-y-2">
              {TRACKS.map((t, i) => (
                <motion.li key={t.name} whileHover={{ x: 6 }}>
                  <button
                    onClick={() => select(i)}
                    className={`flex w-full items-center gap-4 rounded-2xl border p-3 text-left transition ${
                      i === idx ? "border-white/30 bg-white/15" : "border-transparent hover:bg-white/10"
                    }`}
                  >
                    <span className="h-11 w-11 shrink-0 rounded-xl" style={{ background: `linear-gradient(135deg, ${t.colors[0]}, ${t.colors[1]} 60%, ${t.colors[2]})` }} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{t.name}</span>
                      <span className="block truncate text-xs text-white/50">{t.artist}</span>
                    </span>
                    {i === idx && playing ? (
                      <span className="flex h-4 items-end gap-0.5">
                        {[0, 1, 2].map((b) => (
                          <motion.span key={b} className="w-1 rounded bg-white" animate={{ height: ["30%", "100%", "50%"] }} transition={{ duration: 0.7, repeat: Infinity, delay: b * 0.15, repeatType: "mirror" }} />
                        ))}
                      </span>
                    ) : (
                      <span className="text-xs tabular-nums text-white/40">{t.bpm}</span>
                    )}
                  </button>
                </motion.li>
              ))}
            </ul>
          </div>

          <div className={`space-y-5 rounded-[1.75rem] p-5 ${glass}`}>
            <div className="flex items-center gap-2 text-sm text-white/60">
              <SlidersHorizontal size={15} /> Spatial controls
            </div>
            {[
              { label: "Volume", icon: <Volume2 size={15} />, value: volume, set: setVolume },
              { label: "Tone", icon: <Sparkles size={15} />, value: tone, set: setTone },
              { label: "Space", icon: <Waves size={15} />, value: space, set: setSpace },
            ].map((c) => (
              <label key={c.label} className="block">
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 text-white/80">
                    {c.icon} {c.label}
                  </span>
                  <span className="tabular-nums text-white/40">{Math.round(c.value * 100)}</span>
                </div>
                <input type="range" min={0} max={1} step={0.01} value={c.value} onChange={(e) => c.set(Number(e.target.value))} />
              </label>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
