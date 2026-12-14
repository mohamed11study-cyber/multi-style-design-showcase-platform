"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { motion } from "framer-motion";
import { Cpu, Radio, ShieldAlert, Activity, TerminalSquare, Zap } from "lucide-react";

const THEMES: Record<string, string> = {
  cyan: "#00fff0",
  magenta: "#ff2bd6",
  lime: "#b6ff00",
  amber: "#ffb400",
};

type Line = { id: number; kind: "in" | "out" | "err" | "sys"; text: string };

const walk = (prev: number[], min: number, max: number, vol: number) => {
  const last = prev[prev.length - 1] ?? (min + max) / 2;
  const next = Math.min(max, Math.max(min, last + (Math.random() - 0.5) * vol));
  return [...prev.slice(-39), next];
};

const seed = (min: number, max: number) => {
  let arr: number[] = [];
  for (let i = 0; i < 40; i++) arr = walk(arr, min, max, (max - min) * 0.3);
  return arr;
};

function Panel({ title, icon, children, className = "" }: { title: string; icon?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section
      className={`cy-panel relative bg-[#070a18]/80 p-4 ${className}`}
      style={{ clipPath: "polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px)", border: "1px solid color-mix(in srgb, var(--neon) 45%, transparent)" }}
    >
      <header className="mb-3 flex items-center justify-between text-[11px] uppercase tracking-[0.25em]" style={{ color: "var(--neon)" }}>
        <span className="flex items-center gap-2">
          {icon}
          {title}
        </span>
        <span className="opacity-50">▮▮▯</span>
      </header>
      {children}
    </section>
  );
}

function LineChart({ data, max, color = "var(--neon)" }: { data: number[]; max: number; color?: string }) {
  const w = 300;
  const h = 90;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - (v / max) * h}`);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-24 w-full" preserveAspectRatio="none">
      {[0.25, 0.5, 0.75].map((g) => (
        <line key={g} x1="0" x2={w} y1={h * g} y2={h * g} stroke="currentColor" strokeOpacity="0.12" strokeDasharray="3 4" />
      ))}
      <polygon points={`0,${h} ${pts.join(" ")} ${w},${h}`} fill={color} fillOpacity="0.12" />
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth="1.8" style={{ filter: `drop-shadow(0 0 4px ${color})` }} />
    </svg>
  );
}

export default function Cyber() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [theme, setTheme] = useState("cyan");
  const neon = THEMES[theme];
  const [cpu, setCpu] = useState<number[]>(() => seed(20, 90));
  const [mem, setMem] = useState<number[]>(() => seed(40, 75));
  const [net, setNet] = useState<number[]>(() => Array.from({ length: 24 }, () => Math.random() * 100));
  const [clock, setClock] = useState("--:--:--");
  const [glitch, setGlitch] = useState(false);
  const [blips, setBlips] = useState<{ id: number; x: number; y: number }[]>([]);
  const [threat, setThreat] = useState(23);

  useEffect(() => {
    const t = setInterval(() => {
      setCpu((p) => walk(p, 10, 98, 30));
      setMem((p) => walk(p, 35, 80, 8));
      setNet((p) => [...p.slice(1), Math.random() * 100]);
      setThreat((v) => Math.min(99, Math.max(3, Math.round(v + (Math.random() - 0.5) * 12))));
    }, 900);
    const c = setInterval(() => setClock(new Date().toLocaleTimeString("en-GB")), 1000);
    setClock(new Date().toLocaleTimeString("en-GB"));
    const b = setInterval(() => {
      setBlips((p) => [...p.slice(-5), { id: Date.now(), x: 15 + Math.random() * 70, y: 15 + Math.random() * 70 }]);
    }, 1400);
    return () => {
      clearInterval(t);
      clearInterval(c);
      clearInterval(b);
    };
  }, []);

  // glitch on scroll
  useEffect(() => {
    const scroller = rootRef.current?.closest(".site-scroll");
    if (!scroller) return;
    let timeout: ReturnType<typeof setTimeout>;
    const onScroll = () => {
      setGlitch(true);
      clearTimeout(timeout);
      timeout = setTimeout(() => setGlitch(false), 420);
    };
    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      clearTimeout(timeout);
    };
  }, []);

  /* ───── terminal ───── */
  const idRef = useRef(1);
  const [lines, setLines] = useState<Line[]>([
    { id: 0, kind: "sys", text: "NEURAL//GRID kernel 4.2.0 — session established." },
    { id: -1, kind: "sys", text: "Type 'help' to list available commands." },
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [hIdx, setHIdx] = useState(-1);
  const [busy, setBusy] = useState(false);
  const termRef = useRef<HTMLDivElement>(null);

  const push = useCallback((kind: Line["kind"], text: string) => {
    setLines((p) => [...p.slice(-80), { id: idRef.current++, kind, text }]);
  }, []);

  useEffect(() => {
    termRef.current?.scrollTo({ top: termRef.current.scrollHeight });
  }, [lines]);

  const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

  const run = useCallback(
    async (raw: string) => {
      const cmd = raw.trim();
      if (!cmd) return;
      push("in", cmd);
      setHistory((h) => [cmd, ...h].slice(0, 30));
      setHIdx(-1);
      const [name, ...args] = cmd.split(/\s+/);
      switch (name.toLowerCase()) {
        case "help":
          [
            "help            list commands",
            "status          show live system metrics",
            "scan            sweep the local grid for intruders",
            "hack <target>   run a (fictional) breach sequence",
            "theme <name>    cyan | magenta | lime | amber",
            "whoami          identify current operator",
            "date            show grid time",
            "echo <text>     repeat text",
            "clear           wipe the terminal",
          ].forEach((l) => push("out", l));
          break;
        case "status":
          push("out", `CPU ${Math.round(cpu[cpu.length - 1])}% | MEM ${Math.round(mem[mem.length - 1])}% | THREAT ${threat}%`);
          push("out", `UPLINK ${Math.round(net[net.length - 1])} Mb/s | NODES 128 | CORE TEMP ${(52 + Math.random() * 12).toFixed(1)}°C`);
          break;
        case "scan": {
          setBusy(true);
          push("sys", "Initiating sweep…");
          for (let i = 1; i <= 5; i++) {
            await sleep(260);
            push("out", `[${"█".repeat(i * 4)}${"░".repeat(20 - i * 4)}] ${i * 20}%`);
          }
          const found = Math.floor(Math.random() * 4);
          push(found ? "err" : "out", found ? `⚠ ${found} anomalous signature(s) isolated in sector ${Math.floor(Math.random() * 9) + 1}.` : "✔ Sector clean. No intruders detected.");
          setBusy(false);
          break;
        }
        case "hack": {
          const target = args.join(" ") || "mainframe.local";
          setBusy(true);
          const steps = [`Resolving ${target}…`, "Bypassing ICE layer 1…", "Injecting payload 0xDEADBEEF…", "Escalating privileges…", "Extracting data shards…"];
          for (const s of steps) {
            await sleep(380);
            push("out", s);
          }
          await sleep(300);
          push("err", `ACCESS GRANTED → ${target} (this was a simulation)`);
          setBusy(false);
          break;
        }
        case "theme": {
          const t = args[0]?.toLowerCase();
          if (t && THEMES[t]) {
            setTheme(t);
            push("out", `Neon palette set to ${t.toUpperCase()}.`);
          } else push("err", "Unknown palette. Options: cyan, magenta, lime, amber.");
          break;
        }
        case "whoami":
          push("out", "operator@neural-grid — clearance level: OMEGA");
          break;
        case "date":
          push("out", new Date().toString());
          break;
        case "echo":
          push("out", args.join(" "));
          break;
        case "clear":
          setLines([]);
          break;
        default:
          push("err", `command not found: ${name}`);
      }
    },
    [push, cpu, mem, net, threat],
  );

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !busy) {
      run(input);
      setInput("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const n = Math.min(history.length - 1, hIdx + 1);
      if (history[n] !== undefined) {
        setHIdx(n);
        setInput(history[n]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const n = hIdx - 1;
      setHIdx(n);
      setInput(n >= 0 ? history[n] : "");
    }
  };

  const bars = useMemo(() => net, [net]);
  const cpuNow = Math.round(cpu[cpu.length - 1]);
  const circ = 2 * Math.PI * 52;

  return (
    <div
      ref={rootRef}
      className="cy relative min-h-full text-[color:var(--neon)]"
      style={{ ["--neon" as string]: neon, fontFamily: "'Share Tech Mono', monospace", background: "#05060f" }}
    >
      <style>{`
        .cy::before { content:""; position:absolute; inset:0; background-image: linear-gradient(color-mix(in srgb, var(--neon) 8%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--neon) 8%, transparent) 1px, transparent 1px); background-size: 40px 40px; pointer-events:none; mask-image: radial-gradient(ellipse at center, #000 30%, transparent 85%); }
        .cy::after { content:""; position:fixed; inset:0; pointer-events:none; background: repeating-linear-gradient(0deg, rgba(0,0,0,.25) 0 1px, transparent 1px 3px); mix-blend-mode: multiply; z-index: 5; }
        .cy .glitch { position:relative; font-family:'Orbitron',sans-serif; font-weight:900; text-shadow: 0 0 18px color-mix(in srgb, var(--neon) 70%, transparent); }
        .cy .glitch::before, .cy .glitch::after { content: attr(data-text); position:absolute; inset:0; opacity:0; }
        .cy .glitch.on::before { opacity:.9; color:#ff2bd6; animation: cy-g1 .42s steps(2) both; mix-blend-mode: screen; }
        .cy .glitch.on::after { opacity:.9; color:#00fff0; animation: cy-g2 .42s steps(2) both; mix-blend-mode: screen; }
        @keyframes cy-g1 { 0%{clip-path:inset(10% 0 70% 0); transform:translate(-6px,0)} 25%{clip-path:inset(60% 0 10% 0); transform:translate(6px,0)} 50%{clip-path:inset(30% 0 40% 0); transform:translate(-4px,2px)} 75%{clip-path:inset(80% 0 2% 0); transform:translate(5px,-1px)} 100%{clip-path:inset(0 0 100% 0)} }
        @keyframes cy-g2 { 0%{clip-path:inset(70% 0 10% 0); transform:translate(6px,0)} 25%{clip-path:inset(5% 0 80% 0); transform:translate(-6px,0)} 50%{clip-path:inset(50% 0 30% 0); transform:translate(4px,-2px)} 75%{clip-path:inset(20% 0 60% 0); transform:translate(-5px,1px)} 100%{clip-path:inset(0 0 100% 0)} }
        .cy .sweep { transform-origin: 50% 50%; animation: cy-sweep 4s linear infinite; }
        @keyframes cy-sweep { to { transform: rotate(360deg); } }
        .cy .blink { animation: cy-blink 1s steps(2) infinite; }
        @keyframes cy-blink { 50% { opacity: 0; } }
        .cy .neon-btn { border:1px solid var(--neon); padding:6px 12px; font-size:12px; letter-spacing:.2em; text-transform:uppercase; transition: all .2s; }
        .cy .neon-btn:hover { background: var(--neon); color:#05060f; box-shadow: 0 0 20px var(--neon); }
      `}</style>

      <div className="relative z-10 mx-auto max-w-7xl p-4 md:p-6">
        {/* top bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b pb-3 text-xs uppercase tracking-[0.25em]" style={{ borderColor: "color-mix(in srgb, var(--neon) 40%, transparent)" }}>
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full blink" style={{ background: "var(--neon)", boxShadow: "0 0 10px var(--neon)" }} />
            NEURAL//GRID · uplink stable
          </span>
          <span className="tabular-nums">SYS.TIME {clock}</span>
          <span className="flex gap-2">
            {Object.keys(THEMES).map((k) => (
              <button key={k} onClick={() => setTheme(k)} aria-label={k} className="h-4 w-4 transition-transform hover:scale-125" style={{ background: THEMES[k], boxShadow: theme === k ? `0 0 12px ${THEMES[k]}` : "none", outline: theme === k ? `1px solid ${THEMES[k]}` : "none", outlineOffset: 3 }} />
            ))}
          </span>
        </div>

        {/* title */}
        <div className="mb-8">
          <div className="text-xs uppercase tracking-[0.4em] opacity-70">// Tactical overlay v4.2</div>
          <h1 className={`glitch mt-2 text-[clamp(2.2rem,7vw,5.5rem)] leading-none tracking-wider ${glitch ? "on" : ""}`} data-text="NEURAL GRID">
            NEURAL GRID
          </h1>
          <p className="mt-3 max-w-xl text-sm opacity-70">Scroll to trigger signal interference. Type into the console to command the grid — every metric below is live.</p>
        </div>

        <div className="grid gap-4 lg:grid-cols-12">
          {/* metrics */}
          <Panel title="CPU load" icon={<Cpu size={14} />} className="lg:col-span-5">
            <div className="flex items-end justify-between">
              <div className="text-5xl font-black tabular-nums" style={{ fontFamily: "'Orbitron'", textShadow: "0 0 14px var(--neon)" }}>
                {cpuNow}
                <span className="text-xl">%</span>
              </div>
              <span className="text-xs opacity-60">8 cores · 4.2GHz</span>
            </div>
            <LineChart data={cpu} max={100} />
          </Panel>

          <Panel title="Memory" icon={<Activity size={14} />} className="lg:col-span-4">
            <div className="text-5xl font-black tabular-nums" style={{ fontFamily: "'Orbitron'", color: "#ff2bd6", textShadow: "0 0 14px #ff2bd6" }}>
              {Math.round(mem[mem.length - 1])}
              <span className="text-xl">%</span>
            </div>
            <LineChart data={mem} max={100} color="#ff2bd6" />
          </Panel>

          <Panel title="Reactor" icon={<Zap size={14} />} className="lg:col-span-3">
            <div className="grid place-items-center">
              <svg viewBox="0 0 120 120" className="h-28 w-28 -rotate-90">
                <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="8" />
                <motion.circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="var(--neon)"
                  strokeWidth="8"
                  strokeLinecap="square"
                  strokeDasharray={circ}
                  animate={{ strokeDashoffset: circ * (1 - cpuNow / 100) }}
                  transition={{ duration: 0.8 }}
                  style={{ filter: "drop-shadow(0 0 6px var(--neon))" }}
                />
              </svg>
              <div className="-mt-[4.5rem] mb-8 text-center text-xs tracking-widest">
                <div className="text-xl" style={{ fontFamily: "'Orbitron'" }}>
                  {(2.1 + cpuNow / 40).toFixed(1)}
                </div>
                GW
              </div>
            </div>
          </Panel>

          <Panel title="Uplink traffic" icon={<Radio size={14} />} className="lg:col-span-4">
            <div className="flex h-28 items-end gap-[3px]">
              {bars.map((v, i) => (
                <motion.div key={i} className="flex-1" animate={{ height: `${Math.max(6, v)}%` }} transition={{ duration: 0.5 }} style={{ background: "var(--neon)", opacity: 0.35 + (i / bars.length) * 0.65, boxShadow: "0 0 6px var(--neon)" }} />
              ))}
            </div>
            <div className="mt-2 flex justify-between text-[11px] opacity-60">
              <span>-24s</span>
              <span>{Math.round(net[net.length - 1])} Mb/s</span>
            </div>
          </Panel>

          <Panel title="Proximity radar" icon={<ShieldAlert size={14} />} className="lg:col-span-4">
            <div className="relative mx-auto aspect-square max-w-[220px]">
              <svg viewBox="0 0 100 100" className="h-full w-full">
                {[48, 36, 24, 12].map((r) => (
                  <circle key={r} cx="50" cy="50" r={r} fill="none" stroke="currentColor" strokeOpacity="0.25" />
                ))}
                <line x1="50" y1="2" x2="50" y2="98" stroke="currentColor" strokeOpacity="0.2" />
                <line x1="2" y1="50" x2="98" y2="50" stroke="currentColor" strokeOpacity="0.2" />
                <g className="sweep">
                  <path d="M50 50 L50 2 A48 48 0 0 1 84 16 Z" fill="var(--neon)" fillOpacity="0.28" />
                  <line x1="50" y1="50" x2="50" y2="2" stroke="var(--neon)" strokeWidth="0.8" />
                </g>
                {blips.map((b) => (
                  <motion.circle key={b.id} cx={b.x} cy={b.y} r="2" fill="#ff2bd6" initial={{ opacity: 1, scale: 0.5 }} animate={{ opacity: 0, scale: 2.5 }} transition={{ duration: 4 }} style={{ transformOrigin: `${b.x}px ${b.y}px` }} />
                ))}
              </svg>
            </div>
          </Panel>

          <Panel title="Threat index" icon={<ShieldAlert size={14} />} className="lg:col-span-4">
            <div className="text-6xl font-black tabular-nums" style={{ fontFamily: "'Orbitron'", color: threat > 60 ? "#ff2b4d" : "var(--neon)", textShadow: "0 0 16px currentColor" }}>
              {threat}
            </div>
            <div className="mt-2 h-2 bg-white/10">
              <motion.div className="h-full" animate={{ width: `${threat}%` }} style={{ background: threat > 60 ? "#ff2b4d" : "var(--neon)", boxShadow: "0 0 10px currentColor" }} />
            </div>
            <div className="mt-3 text-xs uppercase tracking-widest opacity-70">{threat > 60 ? "Elevated — engage countermeasures" : threat > 30 ? "Guarded — monitor" : "Nominal — all clear"}</div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button className="neon-btn" onClick={() => run("scan")} disabled={busy}>
                Scan
              </button>
              <button className="neon-btn" onClick={() => run("status")}>
                Status
              </button>
            </div>
          </Panel>

          {/* terminal */}
          <Panel title="Console" icon={<TerminalSquare size={14} />} className="lg:col-span-12">
            <div ref={termRef} className="h-64 overflow-y-auto pr-2 text-sm leading-relaxed" onClick={() => document.getElementById("cy-input")?.focus()}>
              {lines.map((l) => (
                <div key={l.id} className={l.kind === "err" ? "text-[#ff2b4d]" : l.kind === "sys" ? "opacity-50" : l.kind === "in" ? "text-white" : ""}>
                  {l.kind === "in" ? <span style={{ color: "var(--neon)" }}>operator@grid:~$ </span> : null}
                  {l.text}
                </div>
              ))}
              <div className="flex items-center">
                <span className="mr-2 shrink-0" style={{ color: "var(--neon)" }}>
                  operator@grid:~$
                </span>
                <input
                  id="cy-input"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onKey}
                  disabled={busy}
                  autoComplete="off"
                  spellCheck={false}
                  className="min-w-0 flex-1 bg-transparent text-white caret-[color:var(--neon)] outline-none"
                  placeholder={busy ? "processing…" : "type a command"}
                />
              </div>
            </div>
          </Panel>
        </div>

        <footer className="mt-8 text-center text-[11px] uppercase tracking-[0.4em] opacity-50">end of transmission ▮</footer>
      </div>
    </div>
  );
}
