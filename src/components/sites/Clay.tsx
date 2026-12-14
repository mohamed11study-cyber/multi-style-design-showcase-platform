"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Pause, Play, Plus, RotateCcw } from "lucide-react";

const clay = (bg: string, depth = 1): CSSProperties => ({
  background: bg,
  boxShadow: `${14 * depth}px ${14 * depth}px ${30 * depth}px rgba(120, 80, 160, 0.22), ${-8 * depth}px ${-8 * depth}px ${20 * depth}px rgba(255,255,255,0.85), inset ${-8 * depth}px ${-8 * depth}px ${16 * depth}px rgba(120, 80, 160, 0.16), inset ${8 * depth}px ${8 * depth}px ${16 * depth}px rgba(255,255,255,0.7)`,
});

const pressed: CSSProperties = {
  boxShadow: "inset 8px 8px 16px rgba(120,80,160,0.25), inset -6px -6px 14px rgba(255,255,255,0.7)",
};

const MOODS = [
  { e: "😫", n: "Drained", c: "#c7d2fe" },
  { e: "😕", n: "Meh", c: "#fde68a" },
  { e: "🙂", n: "Okay", c: "#bbf7d0" },
  { e: "😄", n: "Happy", c: "#fbcfe8" },
  { e: "🤩", n: "Glowing", c: "#fed7aa" },
];

function ClayCard({ children, className = "", color = "#fff5fb", delay = 0 }: { children: ReactNode; className?: string; color?: string; delay?: number }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 30, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, type: "spring", stiffness: 160, damping: 14 }}
      className={`rounded-[44px] p-6 md:p-8 ${className}`}
      style={clay(color)}
    >
      {children}
    </motion.section>
  );
}

function Timer() {
  const [minutes, setMinutes] = useState(10);
  const [left, setLeft] = useState(600);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  useEffect(() => {
    if (running && left <= 0) {
      setRunning(false);
      setDone(true);
      setLeft(0);
      const t = setTimeout(() => setDone(false), 3500);
      return () => clearTimeout(t);
    }
  }, [left, running]);

  const setM = (m: number) => {
    const v = Math.min(60, Math.max(1, m));
    setMinutes(v);
    setLeft(v * 60);
    setRunning(false);
    setDone(false);
  };

  const total = minutes * 60;
  const pct = total ? (left / total) * 100 : 0;
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  return (
    <div className="flex flex-col items-center">
      <div className="relative grid h-64 w-64 place-items-center rounded-full md:h-72 md:w-72" style={clay("#ffe4f1", 1.3)}>
        <div className="absolute inset-5 rounded-full" style={{ ...pressed, background: "#ffeef6" }} />
        <div
          className="absolute inset-8 rounded-full"
          style={{ background: `conic-gradient(#a78bfa ${pct}%, transparent 0)`, mask: "radial-gradient(circle, transparent 62%, #000 63%)", WebkitMask: "radial-gradient(circle, transparent 62%, #000 63%)", transition: "background .5s" }}
        />
        <div className="relative text-center">
          <div className="text-6xl font-black tabular-nums text-[#4a3b6b] md:text-7xl">
            {mm}:{ss}
          </div>
          <div className="text-sm font-bold uppercase tracking-widest text-[#4a3b6b]/50">{done ? "All done! 🎉" : running ? "Focusing" : "Ready"}</div>
        </div>
        <AnimatePresence>
          {done &&
            Array.from({ length: 14 }).map((_, i) => (
              <motion.span
                key={i}
                className="absolute h-5 w-5 rounded-full"
                style={clay(["#fbcfe8", "#c7d2fe", "#bbf7d0", "#fde68a"][i % 4], 0.3)}
                initial={{ x: 0, y: 0, scale: 0 }}
                animate={{ x: Math.cos((i / 14) * Math.PI * 2) * 170, y: Math.sin((i / 14) * Math.PI * 2) * 170, scale: 1.2 }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", stiffness: 80, damping: 10 }}
              />
            ))}
        </AnimatePresence>
      </div>

      <div className="mt-8 flex items-center gap-4">
        <ClayBtn onClick={() => setM(minutes - 5)} label="−5">
          <Minus size={20} />
        </ClayBtn>
        <ClayBtn big color="#c4b5fd" onClick={() => (left <= 0 ? setM(minutes) : setRunning(!running))} label={running ? "Pause" : "Start"}>
          {running ? <Pause size={28} fill="#4a3b6b" /> : <Play size={28} fill="#4a3b6b" className="ml-1" />}
        </ClayBtn>
        <ClayBtn onClick={() => setM(minutes + 5)} label="+5">
          <Plus size={20} />
        </ClayBtn>
      </div>
      <button onClick={() => setM(minutes)} className="mt-6 flex items-center gap-2 text-sm font-bold text-[#4a3b6b]/60 transition hover:text-[#4a3b6b]">
        <RotateCcw size={14} /> Reset · {minutes} min
      </button>
    </div>
  );
}

function ClayBtn({ children, onClick, big, color = "#fff5fb", label }: { children: ReactNode; onClick: () => void; big?: boolean; color?: string; label: string }) {
  const [down, setDown] = useState(false);
  return (
    <motion.button
      aria-label={label}
      onClick={onClick}
      onPointerDown={() => setDown(true)}
      onPointerUp={() => setDown(false)}
      onPointerLeave={() => setDown(false)}
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.92 }}
      className={`grid place-items-center rounded-full text-[#4a3b6b] ${big ? "h-20 w-20" : "h-14 w-14"}`}
      style={down ? { ...clay(color, 0.5), ...pressed } : clay(color, big ? 1 : 0.8)}
    >
      {children}
    </motion.button>
  );
}

export default function Clay() {
  const [water, setWater] = useState(3);
  const [mood, setMood] = useState<number | null>(null);
  const [log, setLog] = useState<number[]>([]);
  const ready = useRef(false);

  useEffect(() => {
    try {
      setWater(Number(localStorage.getItem("clay-water") ?? 3));
      setLog(JSON.parse(localStorage.getItem("clay-moods") ?? "[2,3,1,3,4]"));
    } catch {
      setLog([2, 3, 1, 3, 4]);
    }
    ready.current = true;
  }, []);

  const saveWater = (n: number) => {
    const v = Math.min(8, Math.max(0, n));
    setWater(v);
    localStorage.setItem("clay-water", String(v));
  };
  const pickMood = (i: number) => {
    setMood(i);
    const next = [...log, i].slice(-7);
    setLog(next);
    localStorage.setItem("clay-moods", JSON.stringify(next));
  };

  return (
    <div className="cly relative min-h-full overflow-hidden p-4 md:p-10" style={{ fontFamily: "'Nunito', sans-serif", background: "linear-gradient(160deg,#ffd9e8 0%,#e4d7ff 50%,#cdeefe 100%)", color: "#4a3b6b" }}>
      {/* floating blobs */}
      {[
        { c: "#fde68a", s: 90, x: "6%", y: "12%", d: 7 },
        { c: "#bbf7d0", s: 60, x: "90%", y: "20%", d: 9 },
        { c: "#c7d2fe", s: 120, x: "82%", y: "70%", d: 8 },
        { c: "#fbcfe8", s: 70, x: "4%", y: "78%", d: 10 },
      ].map((b, i) => (
        <motion.div key={i} className="pointer-events-none absolute rounded-full" style={{ ...clay(b.c, 0.8), width: b.s, height: b.s, left: b.x, top: b.y }} animate={{ y: [0, -24, 0], rotate: [0, 8, 0] }} transition={{ duration: b.d, repeat: Infinity, ease: "easeInOut" }} />
      ))}

      <div className="relative mx-auto max-w-5xl">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3 text-2xl font-black">
            <span className="grid h-12 w-12 place-items-center rounded-full text-xl" style={clay("#ffd1e6", 0.7)}>
              ☁️
            </span>
            Puffy
          </div>
          <div className="hidden gap-3 md:flex">
            {["Today", "Habits", "Calm"].map((l, i) => (
              <span key={l} className="rounded-full px-5 py-2 text-sm font-extrabold" style={i === 0 ? { ...pressed, background: "#ffe4f1" } : clay("#fff5fb", 0.5)}>
                {l}
              </span>
            ))}
          </div>
        </motion.div>

        <motion.h1 initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 120, damping: 10 }} className="mb-10 text-[clamp(2.6rem,7vw,5rem)] font-black leading-[1.02] tracking-tight">
          Soft tools for
          <br />
          <span className="inline-block rounded-[32px] px-5 py-1" style={clay("#c4b5fd", 0.8)}>
            gentle days.
          </span>
        </motion.h1>

        <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
          <ClayCard delay={0.1}>
            <h2 className="mb-6 text-2xl font-black">Squishy timer</h2>
            <Timer />
          </ClayCard>

          <div className="space-y-6">
            <ClayCard delay={0.2} color="#e8f6ff">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-2xl font-black">Water</h2>
                <div className="text-3xl font-black tabular-nums">
                  {water}
                  <span className="text-lg opacity-50">/8</span>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-4">
                {Array.from({ length: 8 }).map((_, i) => {
                  const filled = i < water;
                  return (
                    <motion.button
                      key={i}
                      whileHover={{ y: -4 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => saveWater(filled && i === water - 1 ? i : i + 1)}
                      aria-label={`glass ${i + 1}`}
                      className="relative h-20 overflow-hidden rounded-[22px]"
                      style={{ ...pressed, background: "#f3faff" }}
                    >
                      <motion.div className="absolute inset-x-0 bottom-0" initial={false} animate={{ height: filled ? "82%" : "0%" }} transition={{ type: "spring", stiffness: 120, damping: 12 }} style={{ background: "linear-gradient(180deg,#93d5ff,#5bb8f5)", borderRadius: "40% 40% 0 0 / 14% 14% 0 0" }} />
                      <span className="absolute inset-0 grid place-items-center text-xl">{filled ? "💧" : ""}</span>
                    </motion.button>
                  );
                })}
              </div>
              <div className="mt-5 flex gap-3">
                <button onClick={() => saveWater(water + 1)} className="flex-1 rounded-full py-3 font-extrabold transition active:scale-95" style={clay("#bfe6ff", 0.6)}>
                  + Glass
                </button>
                <button onClick={() => saveWater(water - 1)} className="rounded-full px-6 py-3 font-extrabold transition active:scale-95" style={clay("#fff5fb", 0.6)}>
                  −
                </button>
              </div>
            </ClayCard>

            <ClayCard delay={0.3} color="#fff7e6">
              <h2 className="mb-5 text-2xl font-black">How are you?</h2>
              <div className="flex justify-between gap-2">
                {MOODS.map((m, i) => (
                  <motion.button
                    key={m.n}
                    onClick={() => pickMood(i)}
                    whileHover={{ y: -8, scale: 1.1 }}
                    whileTap={{ scale: 0.85 }}
                    animate={mood === i ? { y: [0, -14, 0] } : {}}
                    aria-label={m.n}
                    className="grid aspect-square flex-1 place-items-center rounded-full text-3xl md:text-4xl"
                    style={mood === i ? { ...clay(m.c, 0.7), outline: "4px solid #fff" } : clay(m.c, 0.7)}
                  >
                    {m.e}
                  </motion.button>
                ))}
              </div>
              <div className="mt-4 text-center text-sm font-bold opacity-60">{mood === null ? "Tap a face to log it" : `Logged: ${MOODS[mood].n}`}</div>
              <div className="mt-5 flex items-end justify-center gap-3 border-t-2 border-white/60 pt-4">
                {log.map((m, i) => (
                  <motion.div key={i + "-" + m} initial={{ scale: 0 }} animate={{ scale: 1 }} className="grid h-10 w-10 place-items-center rounded-full text-lg" style={{ ...clay(MOODS[m].c, 0.4), marginBottom: m * 6 }}>
                    {MOODS[m].e}
                  </motion.div>
                ))}
              </div>
            </ClayCard>
          </div>
        </div>
        <div className="py-10 text-center text-sm font-extrabold opacity-50">Made of 100% imaginary clay ☁️</div>
      </div>
    </div>
  );
}
