"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { Check, Delete, Lightbulb, Pause, Play, RotateCcw, Sun, Moon, CloudSun } from "lucide-react";

const ACCENTS = ["#0071e3", "#bf5af2", "#ff375f", "#ff9f0a", "#30d158", "#00c7be"];
const HABITS = ["Drink water", "Read 20 pages", "Move 30 min", "Meditate", "Write a line"];
const DAYS = ["M", "T", "W", "T", "F", "S", "S"];
const TIPS = [
  "Group related things. Proximity implies relationship.",
  "A good tile does one thing, and does it beautifully.",
  "Consistent radius = visual calm. Mix sizes, not corner styles.",
  "Hierarchy comes from size contrast, not decoration.",
  "Leave gutters equal. The grid is the design.",
];

function Tile({ children, className = "", delay = 0, dark = false, style }: { children: ReactNode; className?: string; delay?: number; dark?: boolean; style?: React.CSSProperties }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, type: "spring", stiffness: 220, damping: 24 }}
      whileHover={{ y: -4, boxShadow: "0 18px 40px rgba(0,0,0,0.10)" }}
      className={`relative overflow-hidden rounded-[28px] p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_6px_20px_rgba(0,0,0,0.05)] ${dark ? "text-white" : "bg-white text-[#1d1d1f]"} ${className}`}
      style={style}
    >
      {children}
    </motion.div>
  );
}

const Label = ({ children }: { children: ReactNode }) => <div className="text-xs font-semibold uppercase tracking-wider text-black/40">{children}</div>;

/* ───── calculator ───── */
function Calculator() {
  const [display, setDisplay] = useState("0");
  const [acc, setAcc] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [fresh, setFresh] = useState(true);
  const [expr, setExpr] = useState("");

  const compute = (a: number, b: number, o: string) => {
    switch (o) {
      case "+": return a + b;
      case "−": return a - b;
      case "×": return a * b;
      case "÷": return b === 0 ? NaN : a / b;
      default: return b;
    }
  };
  const fmt = (n: number) => (Number.isFinite(n) ? String(parseFloat(n.toPrecision(12))) : "Error");

  const digit = (d: string) => {
    if (display === "Error") return reset(d);
    if (fresh) {
      setDisplay(d === "." ? "0." : d);
      setFresh(false);
    } else if (d === "." ? !display.includes(".") : true) {
      setDisplay(display === "0" && d !== "." ? d : display.length < 14 ? display + d : display);
    }
  };
  const reset = (d?: string) => {
    setAcc(null);
    setOp(null);
    setExpr("");
    setDisplay(d ?? "0");
    setFresh(!d);
  };
  const operator = (o: string) => {
    if (display === "Error") return;
    const cur = parseFloat(display);
    if (acc !== null && op && !fresh) {
      const r = compute(acc, cur, op);
      setAcc(r);
      setDisplay(fmt(r));
      setExpr(`${fmt(r)} ${o}`);
    } else {
      setAcc(cur);
      setExpr(`${display} ${o}`);
    }
    setOp(o);
    setFresh(true);
  };
  const equals = () => {
    if (acc === null || !op) return;
    const cur = parseFloat(display);
    const r = compute(acc, cur, op);
    setExpr(`${fmt(acc)} ${op} ${display} =`);
    setDisplay(fmt(r));
    setAcc(null);
    setOp(null);
    setFresh(true);
  };
  const sign = () => display !== "Error" && display !== "0" && setDisplay(display.startsWith("-") ? display.slice(1) : "-" + display);
  const percent = () => display !== "Error" && setDisplay(fmt(parseFloat(display) / 100));
  const back = () => {
    if (fresh || display === "Error") return;
    setDisplay(display.length > 1 && !(display.length === 2 && display.startsWith("-")) ? display.slice(0, -1) : "0");
  };

  const keys: { l: string; t: "n" | "o" | "f" | "e"; fn: () => void; w?: number }[] = [
    { l: "AC", t: "f", fn: () => reset() },
    { l: "±", t: "f", fn: sign },
    { l: "%", t: "f", fn: percent },
    { l: "÷", t: "o", fn: () => operator("÷") },
    ...["7", "8", "9"].map((d) => ({ l: d, t: "n" as const, fn: () => digit(d) })),
    { l: "×", t: "o", fn: () => operator("×") },
    ...["4", "5", "6"].map((d) => ({ l: d, t: "n" as const, fn: () => digit(d) })),
    { l: "−", t: "o", fn: () => operator("−") },
    ...["1", "2", "3"].map((d) => ({ l: d, t: "n" as const, fn: () => digit(d) })),
    { l: "+", t: "o", fn: () => operator("+") },
    { l: "0", t: "n", fn: () => digit("0") },
    { l: ".", t: "n", fn: () => digit(".") },
    { l: "⌫", t: "f", fn: back },
    { l: "=", t: "e", fn: equals },
  ];

  return (
    <div className="flex h-full flex-col">
      <div className="mb-2 flex-1 text-right">
        <div className="h-5 text-sm text-black/40">{expr}</div>
        <div className="truncate text-5xl font-light tabular-nums tracking-tight md:text-6xl">{display}</div>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {keys.map((k) => (
          <motion.button
            key={k.l}
            whileTap={{ scale: 0.9 }}
            onClick={k.fn}
            className="grid h-12 place-items-center rounded-2xl text-lg font-medium transition-colors md:h-14"
            style={{
              background: k.t === "o" || k.t === "e" ? "var(--ac)" : k.t === "f" ? "#e8e8ed" : "#f5f5f7",
              color: k.t === "o" || k.t === "e" ? "#fff" : "#1d1d1f",
              outline: op === k.l && fresh ? "3px solid #1d1d1f33" : "none",
            }}
          >
            {k.l === "⌫" ? <Delete size={18} /> : k.l}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

/* ───── focus timer ───── */
function FocusTimer() {
  const modes = [
    { name: "Focus", s: 25 * 60 },
    { name: "Break", s: 5 * 60 },
    { name: "Long", s: 15 * 60 },
  ];
  const [mode, setMode] = useState(0);
  const [left, setLeft] = useState(modes[0].s);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState(0);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(t);
  }, [running]);

  useEffect(() => {
    if (left === 0 && running) {
      setRunning(false);
      if (mode === 0) setSessions((s) => s + 1);
    }
  }, [left, running, mode]);

  const pick = (i: number) => {
    setMode(i);
    setLeft(modes[i].s);
    setRunning(false);
  };
  const total = modes[mode].s;
  const r = 38;
  const c = 2 * Math.PI * r;
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  return (
    <div className="flex h-full items-center gap-5">
      <div className="relative h-[110px] w-[110px] shrink-0">
        <svg viewBox="0 0 100 100" className="-rotate-90">
          <circle cx="50" cy="50" r={r} fill="none" stroke="#f0f0f3" strokeWidth="9" />
          <motion.circle cx="50" cy="50" r={r} fill="none" stroke="var(--ac)" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} animate={{ strokeDashoffset: c * (1 - left / total) }} transition={{ duration: 0.5 }} />
        </svg>
        <div className="absolute inset-0 grid place-items-center text-xl font-semibold tabular-nums">
          {mm}:{ss}
        </div>
      </div>
      <div className="min-w-0 flex-1">
        <Label>Focus timer · {sessions} done</Label>
        <div className="mt-2 flex gap-1 rounded-full bg-[#f0f0f3] p-1 text-xs font-medium">
          {modes.map((m, i) => (
            <button key={m.name} onClick={() => pick(i)} className={`flex-1 rounded-full py-1.5 transition ${mode === i ? "bg-white shadow-sm" : "text-black/50"}`}>
              {m.name}
            </button>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          <button onClick={() => setRunning(!running)} className="flex flex-1 items-center justify-center gap-2 rounded-full py-2 text-sm font-medium text-white" style={{ background: "var(--ac)" }}>
            {running ? <Pause size={14} /> : <Play size={14} />} {running ? "Pause" : "Start"}
          </button>
          <button onClick={() => pick(mode)} aria-label="Reset" className="grid h-9 w-9 place-items-center rounded-full bg-[#f0f0f3]">
            <RotateCcw size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───── habits ───── */
type HabitMap = Record<string, boolean[]>;

export default function Bento() {
  const [accent, setAccent] = useState(ACCENTS[0]);
  const [now, setNow] = useState<Date | null>(null);
  const [habits, setHabits] = useState<HabitMap>({});
  const [note, setNote] = useState("");
  const [tip, setTip] = useState(0);

  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    try {
      const h = localStorage.getItem("bento-habits");
      setHabits(h ? JSON.parse(h) : {});
      setNote(localStorage.getItem("bento-note") ?? "Ship the thing.\nCall mom.\nBuy lemons.");
      setAccent(localStorage.getItem("bento-accent") ?? ACCENTS[0]);
    } catch {
      setHabits({});
    }
    return () => clearInterval(t);
  }, []);

  const today = now ? (now.getDay() + 6) % 7 : 0;
  const toggleHabit = (name: string, d: number) => {
    setHabits((p) => {
      const arr = [...(p[name] ?? Array(7).fill(false))];
      arr[d] = !arr[d];
      const next = { ...p, [name]: arr };
      localStorage.setItem("bento-habits", JSON.stringify(next));
      return next;
    });
  };
  const doneToday = HABITS.filter((h) => habits[h]?.[today]).length;
  const totalChecks = HABITS.reduce((n, h) => n + (habits[h]?.filter(Boolean).length ?? 0), 0);

  const greeting = now ? (now.getHours() < 12 ? "Good morning" : now.getHours() < 18 ? "Good afternoon" : "Good evening") : "Hello";
  const GreetIcon = now && now.getHours() < 12 ? Sun : now && now.getHours() < 18 ? CloudSun : Moon;

  const time = useMemo(() => (now ? now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false }) : "--:--"), [now]);

  return (
    <div className="bnt min-h-full bg-[#f2f2f7] p-4 md:p-8" style={{ fontFamily: "'DM Sans', sans-serif", ["--ac" as string]: accent }}>
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#1d1d1f] md:text-5xl">Everything, at a glance.</h1>
            <p className="mt-2 text-black/50">One dashboard. Every tile is alive.</p>
          </div>
          <div className="hidden text-sm font-medium text-black/40 md:block">Bento · 6 / 10</div>
        </div>

        <div className="grid auto-rows-[minmax(170px,auto)] grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
          {/* hero */}
          <Tile dark className="sm:col-span-2 md:row-span-2" delay={0} style={{ background: `linear-gradient(145deg, ${accent}, #1d1d1f 130%)`, transition: "background .5s" }}>
            <div className="flex h-full flex-col justify-between">
              <div className="flex items-center gap-2 text-sm font-medium text-white/80">
                <GreetIcon size={18} /> {greeting}
              </div>
              <div>
                <div className="text-[clamp(4.5rem,12vw,8rem)] font-bold leading-none tracking-tighter tabular-nums">{time}</div>
                <div className="mt-2 text-lg text-white/70">{now ? now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) : " "}</div>
              </div>
              <div className="flex gap-2">
                <span className="rounded-full bg-white/15 px-3 py-1 text-sm backdrop-blur">{doneToday}/{HABITS.length} habits today</span>
                <span className="rounded-full bg-white/15 px-3 py-1 text-sm backdrop-blur">{totalChecks} this week</span>
              </div>
            </div>
          </Tile>

          {/* calculator */}
          <Tile className="sm:col-span-2 md:row-span-3" delay={0.06}>
            <Calculator />
          </Tile>

          {/* habits */}
          <Tile className="sm:col-span-2 md:row-span-2" delay={0.12}>
            <div className="mb-3 flex items-center justify-between">
              <Label>Habit tracker</Label>
              <div className="flex gap-[6px] pr-1 text-[10px] font-semibold text-black/30">
                {DAYS.map((d, i) => (
                  <span key={i} className="grid w-7 place-items-center" style={{ color: i === today ? accent : undefined }}>
                    {d}
                  </span>
                ))}
              </div>
            </div>
            <ul className="space-y-2">
              {HABITS.map((h) => (
                <li key={h} className="flex items-center justify-between rounded-2xl bg-[#f5f5f7] px-3 py-2">
                  <span className="text-sm font-medium">{h}</span>
                  <span className="flex gap-[6px]">
                    {DAYS.map((_, d) => {
                      const on = habits[h]?.[d];
                      return (
                        <motion.button
                          key={d}
                          whileTap={{ scale: 0.8 }}
                          onClick={() => toggleHabit(h, d)}
                          aria-label={`${h} day ${d + 1}`}
                          className="grid h-7 w-7 place-items-center rounded-full border-2 transition-colors"
                          style={{ background: on ? accent : "transparent", borderColor: on ? accent : d === today ? accent : "#d2d2d7" }}
                        >
                          {on && <Check size={14} color="#fff" strokeWidth={3} />}
                        </motion.button>
                      );
                    })}
                  </span>
                </li>
              ))}
            </ul>
          </Tile>

          {/* focus */}
          <Tile className="sm:col-span-2" delay={0.18}>
            <FocusTimer />
          </Tile>

          {/* notes */}
          <Tile className="sm:col-span-2" delay={0.24} style={{ background: "#fff8dc" }}>
            <Label>Quick note</Label>
            <textarea
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                localStorage.setItem("bento-note", e.target.value);
              }}
              className="mt-2 h-[calc(100%-1.5rem)] min-h-[110px] w-full resize-none bg-transparent text-base leading-relaxed outline-none"
              placeholder="Type something…"
            />
          </Tile>

          {/* accent */}
          <Tile delay={0.3}>
            <Label>Accent</Label>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {ACCENTS.map((c) => (
                <motion.button
                  key={c}
                  whileHover={{ scale: 1.12 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    setAccent(c);
                    localStorage.setItem("bento-accent", c);
                  }}
                  aria-label={c}
                  className="aspect-square rounded-2xl"
                  style={{ background: c, boxShadow: accent === c ? `0 0 0 3px #fff, 0 0 0 5px ${c}` : "none" }}
                />
              ))}
            </div>
          </Tile>

          {/* tip */}
          <Tile delay={0.36} className="cursor-pointer">
            <button onClick={() => setTip((t) => (t + 1) % TIPS.length)} className="flex h-full w-full flex-col justify-between text-left">
              <div className="flex items-center justify-between">
                <Label>Design tip</Label>
                <Lightbulb size={16} style={{ color: accent }} />
              </div>
              <motion.p key={tip} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-base font-medium leading-snug">
                {TIPS[tip]}
              </motion.p>
              <span className="text-xs text-black/30">Tap for another</span>
            </button>
          </Tile>
        </div>
      </div>
    </div>
  );
}
