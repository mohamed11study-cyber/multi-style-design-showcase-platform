"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Droplets, Leaf, Pause, Play, RotateCcw, Sprout } from "lucide-react";

const PATTERNS = [
  { name: "Box", hint: "4 · 4 · 4 · 4 — steady focus", d: [4, 4, 4, 4] },
  { name: "Calm", hint: "4 · 7 · 8 — deep rest", d: [4, 7, 8, 0] },
  { name: "Coherent", hint: "5 · 5 — heart rhythm", d: [5, 0, 5, 0] },
];
const PHASES = ["Breathe in", "Hold", "Breathe out", "Rest"];
const KINDS = [
  { name: "Poppy", c: "#e07a5f" },
  { name: "Sunflower", c: "#f2b84b" },
  { name: "Lilac", c: "#a68bc4" },
];

type Plot = { kind: number; growth: number } | null;
const MAX_GROWTH = 8;

function PlantSvg({ kind, growth }: { kind: number; growth: number }) {
  const stage = Math.min(4, Math.ceil(growth / 2));
  const c = KINDS[kind].c;
  const top = 100 - [0, 14, 38, 56, 62][stage];
  return (
    <svg viewBox="0 0 100 120" className="h-full w-full overflow-visible">
      <ellipse cx="50" cy="104" rx="34" ry="9" fill="#6b4f3a" />
      <ellipse cx="50" cy="101" rx="26" ry="6" fill="#8a6a4f" />
      {stage >= 1 && (
        <motion.path
          d={`M50 102 C50 ${(102 + top) / 2 + 6}, 46 ${(102 + top) / 2 - 6}, 50 ${top}`}
          stroke="#5c8a4a"
          strokeWidth="4"
          strokeLinecap="round"
          fill="none"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1, ease: "easeOut" }}
          key={`stem-${stage}`}
        />
      )}
      {stage >= 2 && (
        <>
          <motion.ellipse cx="38" cy={top + (102 - top) * 0.45} rx="11" ry="5" fill="#7fae63" initial={{ scale: 0 }} animate={{ scale: 1, rotate: -28 }} style={{ transformOrigin: "46px 70px", transformBox: "fill-box" }} transition={{ type: "spring", stiffness: 120 }} />
          <motion.ellipse cx="62" cy={top + (102 - top) * 0.6} rx="11" ry="5" fill="#6a9c54" initial={{ scale: 0 }} animate={{ scale: 1, rotate: 28 }} style={{ transformBox: "fill-box" }} transition={{ type: "spring", stiffness: 120, delay: 0.1 }} />
        </>
      )}
      {stage === 3 && <motion.ellipse cx="50" cy={top - 4} rx="7" ry="10" fill={c} initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ transformBox: "fill-box", transformOrigin: "center bottom" }} transition={{ type: "spring", stiffness: 140 }} />}
      {stage === 4 && (
        <motion.g initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 80, damping: 9 }} style={{ transformOrigin: `50px ${top}px` }}>
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <ellipse key={a} cx="50" cy={top - 11} rx="6.5" ry="11" fill={c} transform={`rotate(${a} 50 ${top})`} opacity="0.95" />
          ))}
          <circle cx="50" cy={top} r="6" fill={kindCenter(kind)} />
        </motion.g>
      )}
    </svg>
  );
}
const kindCenter = (k: number) => (k === 1 ? "#6b3e1e" : "#f6e7a8");

export default function Organic() {
  /* ───── breathing ───── */
  const [pIdx, setPIdx] = useState(0);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState(0);
  const [count, setCount] = useState(4);
  const [cycles, setCycles] = useState(0);
  const pattern = PATTERNS[pIdx];

  const nextPhase = (from: number) => {
    let n = (from + 1) % 4;
    let guard = 0;
    while (pattern.d[n] === 0 && guard++ < 4) n = (n + 1) % 4;
    if (n <= from && from !== -1) setCycles((c) => c + 1);
    setPhase(n);
    setCount(pattern.d[n]);
  };

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => {
      if (count > 1) setCount(count - 1);
      else nextPhase(phase);
    }, 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, phase, count, pIdx]);

  const reset = (idx = pIdx) => {
    setRunning(false);
    setPhase(0);
    setCount(PATTERNS[idx].d[0]);
    setCycles(0);
  };
  const choose = (i: number) => {
    setPIdx(i);
    reset(i);
  };

  const scale = phase === 0 || phase === 1 ? 1 : 0.58;
  const dur = running ? pattern.d[phase] : 0.8;

  /* ───── garden ───── */
  const [plots, setPlots] = useState<Plot[]>(Array(6).fill(null));
  const [tool, setTool] = useState<"seed" | "water">("seed");
  const [seed, setSeed] = useState(0);
  const [drops, setDrops] = useState<number | null>(null);

  useEffect(() => {
    try {
      const s = localStorage.getItem("org-garden");
      if (s) setPlots(JSON.parse(s));
    } catch {
      /* ignore */
    }
  }, []);

  const save = (p: Plot[]) => {
    setPlots(p);
    localStorage.setItem("org-garden", JSON.stringify(p));
  };

  const tapPlot = (i: number) => {
    const p = [...plots];
    if (tool === "seed") {
      if (p[i]) return;
      p[i] = { kind: seed, growth: 1 };
    } else {
      if (!p[i]) return;
      if (p[i]!.growth >= MAX_GROWTH) return;
      p[i] = { ...p[i]!, growth: p[i]!.growth + 1 };
      setDrops(i);
      setTimeout(() => setDrops(null), 700);
    }
    save(p);
  };
  const uproot = (i: number) => {
    const p = [...plots];
    p[i] = null;
    save(p);
  };

  const bloomed = useMemo(() => plots.filter((p) => p && p.growth >= MAX_GROWTH).length, [plots]);

  return (
    <div className="org relative min-h-full overflow-hidden text-[#2f3e2c]" style={{ fontFamily: "'Fraunces', serif", background: "linear-gradient(180deg,#f3efe2 0%,#e8efe0 45%,#dbe8d3 100%)" }}>
      <style>{`
        .org .morph { animation: org-morph 14s ease-in-out infinite; }
        .org .morph2 { animation: org-morph 19s ease-in-out infinite reverse; }
        @keyframes org-morph {
          0%,100% { border-radius: 60% 40% 30% 70% / 60% 30% 70% 40%; transform: rotate(0deg); }
          33% { border-radius: 30% 60% 70% 40% / 50% 60% 30% 60%; transform: rotate(40deg); }
          66% { border-radius: 50% 50% 33% 67% / 55% 27% 73% 45%; transform: rotate(-30deg); }
        }
        .org .pollen { animation: org-float linear infinite; }
        @keyframes org-float { from { transform: translate(0, 0); opacity:0 } 10% { opacity:.8 } to { transform: translate(60px, -520px); opacity:0 } }
        .org .drop { animation: org-drop .7s ease-in forwards; }
        @keyframes org-drop { from { transform: translateY(-30px); opacity: 1 } to { transform: translateY(40px); opacity: 0 } }
      `}</style>

      {/* ambient blobs */}
      <div className="morph pointer-events-none absolute -left-32 -top-24 h-[28rem] w-[28rem] bg-[#c9d9b8] opacity-70 blur-2xl" />
      <div className="morph2 pointer-events-none absolute -right-28 top-[38%] h-[26rem] w-[26rem] bg-[#f0d9c4] opacity-70 blur-2xl" />
      <div className="morph pointer-events-none absolute -bottom-24 left-1/4 h-80 w-80 bg-[#b9d1c4] opacity-60 blur-2xl" />
      {Array.from({ length: 12 }).map((_, i) => (
        <span key={i} className="pollen pointer-events-none absolute h-2 w-2 rounded-full bg-[#f2b84b]" style={{ left: `${(i * 83) % 100}%`, bottom: -10, animationDuration: `${12 + (i % 5) * 3}s`, animationDelay: `${i * 1.3}s` }} />
      ))}

      <div className="relative mx-auto max-w-5xl px-5 pb-20 pt-8">
        <nav className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xl font-semibold">
            <span className="morph grid h-10 w-10 place-items-center bg-[#7a9e6b] text-white">
              <Leaf size={18} />
            </span>
            Moss &amp; Marrow
          </div>
          <div className="hidden gap-6 text-sm md:flex">
            <span>Breathe</span>
            <span>Garden</span>
            <span>Notes</span>
          </div>
        </nav>

        <header className="mt-16 text-center md:mt-24">
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2 }} className="text-[clamp(2.6rem,8vw,6rem)] font-semibold italic leading-[1.02] tracking-tight">
            Slow down.
            <br />
            <span className="not-italic text-[#7a9e6b]">Grow something.</span>
          </motion.h1>
          <p className="mx-auto mt-6 max-w-lg text-lg text-[#2f3e2c]/70">Two small rituals — breathe with the blob, then tend a little garden that remembers you.</p>
        </header>

        {/* breathing */}
        <section className="mt-20 grid items-center gap-10 md:grid-cols-2">
          <div className="relative mx-auto grid h-[22rem] w-[22rem] max-w-full place-items-center">
            <motion.div className="morph absolute h-full w-full bg-[#b6cfa3]/60" animate={{ scale }} transition={{ duration: dur, ease: "easeInOut" }} />
            <motion.div className="morph2 absolute h-[82%] w-[82%] bg-[#9ec08d]/70" animate={{ scale }} transition={{ duration: dur, ease: "easeInOut", delay: 0.1 }} />
            <motion.div className="morph absolute h-[60%] w-[60%] bg-[#7a9e6b]" animate={{ scale }} transition={{ duration: dur, ease: "easeInOut", delay: 0.2 }} style={{ boxShadow: "0 30px 60px #7a9e6b55" }} />
            <div className="relative text-center text-white">
              <div className="text-4xl font-semibold tabular-nums">{running ? count : "·"}</div>
              <div className="mt-1 text-lg italic">{running ? PHASES[phase] : "Ready?"}</div>
            </div>
          </div>

          <div>
            <h2 className="text-3xl font-semibold">Breathing guide</h2>
            <p className="mt-2 text-[#2f3e2c]/70">{pattern.hint}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {PATTERNS.map((p, i) => (
                <button key={p.name} onClick={() => choose(i)} className="rounded-[999px] px-5 py-2 text-sm transition" style={{ background: pIdx === i ? "#2f3e2c" : "rgba(255,255,255,.6)", color: pIdx === i ? "#f3efe2" : "#2f3e2c", borderRadius: "60% 40% 55% 45% / 50% 55% 45% 50%" }}>
                  {p.name}
                </button>
              ))}
            </div>
            <div className="mt-8 flex items-center gap-4">
              <button onClick={() => setRunning(!running)} className="morph flex h-16 w-16 items-center justify-center bg-[#2f3e2c] text-[#f3efe2] transition hover:scale-105 active:scale-95" aria-label={running ? "Pause" : "Begin"}>
                {running ? <Pause size={22} /> : <Play size={22} className="ml-1" />}
              </button>
              <button onClick={() => reset()} className="grid h-11 w-11 place-items-center rounded-full bg-white/60 transition hover:bg-white" aria-label="Reset">
                <RotateCcw size={16} />
              </button>
              <div className="ml-2 text-sm text-[#2f3e2c]/70">
                <b className="text-xl text-[#2f3e2c]">{cycles}</b> cycles
              </div>
            </div>
          </div>
        </section>

        {/* garden */}
        <section className="mt-28">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-4xl font-semibold italic">The little garden</h2>
              <p className="mt-2 text-[#2f3e2c]/70">Choose a seed, plant it in the soil, then water until it blooms. {bloomed > 0 && <b className="text-[#7a9e6b]">{bloomed} in bloom 🌸</b>}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setTool("seed")} className="flex items-center gap-2 px-4 py-2 text-sm transition" style={{ borderRadius: "55% 45% 50% 50% / 45% 55% 45% 55%", background: tool === "seed" ? "#2f3e2c" : "rgba(255,255,255,.6)", color: tool === "seed" ? "#f3efe2" : "#2f3e2c" }}>
                <Sprout size={15} /> Plant
              </button>
              <button onClick={() => setTool("water")} className="flex items-center gap-2 px-4 py-2 text-sm transition" style={{ borderRadius: "45% 55% 50% 50% / 55% 45% 55% 45%", background: tool === "water" ? "#3d7ea6" : "rgba(255,255,255,.6)", color: tool === "water" ? "#fff" : "#2f3e2c" }}>
                <Droplets size={15} /> Water
              </button>
            </div>
          </div>

          {tool === "seed" && (
            <div className="mt-6 flex gap-3">
              {KINDS.map((k, i) => (
                <button key={k.name} onClick={() => setSeed(i)} className="flex items-center gap-2 bg-white/60 px-4 py-2 text-sm transition hover:bg-white" style={{ borderRadius: "50% 50% 45% 55% / 55% 45% 55% 45%", outline: seed === i ? `2px solid ${k.c}` : "none", outlineOffset: 2 }}>
                  <span className="h-3 w-3 rounded-full" style={{ background: k.c }} />
                  {k.name}
                </button>
              ))}
            </div>
          )}

          <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3">
            {plots.map((p, i) => (
              <motion.div key={i} whileHover={{ y: -4 }} className="group relative">
                <button
                  onClick={() => tapPlot(i)}
                  aria-label={`plot ${i + 1}`}
                  className="morph2 relative block aspect-square w-full overflow-hidden bg-white/55 p-6 shadow-[0_20px_40px_rgba(90,110,70,0.15)] backdrop-blur-sm transition hover:bg-white/80"
                  style={{ cursor: tool === "water" ? "pointer" : p ? "default" : "copy" }}
                >
                  {p ? (
                    <PlantSvg kind={p.kind} growth={p.growth} />
                  ) : (
                    <div className="grid h-full w-full place-items-center text-sm italic text-[#2f3e2c]/40">{tool === "seed" ? "tap to plant" : "empty soil"}</div>
                  )}
                  {drops === i && (
                    <div className="pointer-events-none absolute inset-x-0 top-4 flex justify-center gap-4">
                      {[0, 1, 2].map((d) => (
                        <span key={d} className="drop text-xl" style={{ animationDelay: `${d * 0.12}s` }}>
                          💧
                        </span>
                      ))}
                    </div>
                  )}
                </button>
                {p && (
                  <>
                    <div className="mx-auto mt-3 h-1.5 w-2/3 overflow-hidden rounded-full bg-white/60">
                      <motion.div className="h-full rounded-full" style={{ background: KINDS[p.kind].c }} animate={{ width: `${(p.growth / MAX_GROWTH) * 100}%` }} />
                    </div>
                    <button onClick={() => uproot(i)} className="absolute right-2 top-2 rounded-full bg-white/80 px-2 py-0.5 text-xs opacity-0 transition group-hover:opacity-100">
                      uproot
                    </button>
                  </>
                )}
              </motion.div>
            ))}
          </div>
        </section>

        <footer className="mt-24 text-center text-sm italic text-[#2f3e2c]/50">“Nature does not hurry, yet everything is accomplished.”</footer>
      </div>
    </div>
  );
}
