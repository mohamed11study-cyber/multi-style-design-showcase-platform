"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";

const ACCENTS = [
  { name: "Signal Red", value: "#E30613" },
  { name: "Cobalt", value: "#0033CC" },
  { name: "Orange", value: "#FF5A00" },
];

const RATIOS = [
  { name: "Major Second", v: 1.125 },
  { name: "Minor Third", v: 1.2 },
  { name: "Major Third", v: 1.25 },
  { name: "Perfect Fourth", v: 1.333 },
  { name: "Perfect Fifth", v: 1.5 },
  { name: "Golden", v: 1.618 },
];

const PRINCIPLES = [
  ["Grid", "Every element is placed on a mathematical grid. Alignment is the only decoration."],
  ["Asymmetry", "Balance is built from tension, not mirroring. Flush left, ragged right."],
  ["Objectivity", "Photography and type speak plainly. Content leads, ornament follows nothing."],
  ["Hierarchy", "Size, weight and position — three levers, used with discipline."],
];

function Slider({ label, value, min, max, step = 1, onChange, unit }: { label: string; value: number; min: number; max: number; step?: number; onChange: (n: number) => void; unit: string }) {
  return (
    <label className="block border-t-2 border-black pt-2">
      <div className="flex items-baseline justify-between text-[11px] font-bold uppercase tracking-widest">
        <span>{label}</span>
        <span className="tabular-nums" style={{ color: "var(--ac)" }}>
          {value}
          {unit}
        </span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="swz-range mt-2 w-full" />
    </label>
  );
}

export default function Swiss() {
  const [accentIdx, setAccentIdx] = useState(0);
  const accent = ACCENTS[accentIdx].value;
  const [text, setText] = useState("Form follows the grid.");
  const [size, setSize] = useState(96);
  const [leadingRatio, setLeadingRatio] = useState(1.0);
  const [tracking, setTracking] = useState(-3);
  const [weight, setWeight] = useState(900);
  const [align, setAlign] = useState<"left" | "right" | "center">("left");
  const [upper, setUpper] = useState(false);
  const [showBaseline, setShowBaseline] = useState(true);
  const [showColumns, setShowColumns] = useState(true);
  const [invert, setInvert] = useState(false);
  const [base, setBase] = useState(16);
  const [ratioIdx, setRatioIdx] = useState(2);

  const lineHeight = Math.round(size * leadingRatio);
  const scale = useMemo(() => {
    const r = RATIOS[ratioIdx].v;
    return [5, 4, 3, 2, 1, 0, -1].map((n) => ({ n, px: Math.round(base * Math.pow(r, n) * 100) / 100 }));
  }, [base, ratioIdx]);

  const fg = invert ? "#fff" : "#000";
  const bg = invert ? "#000" : "#fff";

  return (
    <div className="swz min-h-full bg-white text-black" style={{ fontFamily: "'Inter', 'Helvetica Neue', Arial, sans-serif", ["--ac" as string]: accent }}>
      <style>{`
        .swz .swz-range { -webkit-appearance:none; appearance:none; height:2px; background:#000; outline:none; }
        .swz .swz-range::-webkit-slider-thumb { -webkit-appearance:none; width:14px; height:14px; background:var(--ac); border-radius:0; cursor:pointer; }
        .swz .swz-range::-moz-range-thumb { width:14px; height:14px; background:var(--ac); border:none; border-radius:0; cursor:pointer; }
        .swz .btn { border:2px solid #000; padding:6px 12px; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:.1em; transition: background .15s, color .15s; }
        .swz .btn:hover { background:#000; color:#fff; }
        .swz .btn.on { background: var(--ac); border-color: var(--ac); color:#fff; }
        .swz .tester:focus { outline: none; }
        .swz .tester::selection { background: var(--ac); color: #fff; }
      `}</style>

      {/* header */}
      <header className="grid grid-cols-12 border-b-2 border-black">
        <div className="col-span-6 border-r-2 border-black p-4 text-xs font-bold uppercase tracking-widest md:col-span-3">Raster / Nº 03</div>
        <nav className="col-span-6 flex items-center justify-end gap-6 p-4 text-xs font-bold uppercase tracking-widest md:col-span-9 md:justify-start">
          <span style={{ color: accent }}>01 Index</span>
          <span>02 Laboratory</span>
          <span className="hidden sm:inline">03 Scale</span>
          <span className="hidden sm:inline">04 Principles</span>
        </nav>
      </header>

      {/* hero */}
      <section className="grid grid-cols-12 border-b-2 border-black">
        <div className="col-span-12 flex flex-col justify-between border-black p-4 md:col-span-3 md:border-r-2">
          <div className="text-xs font-bold uppercase leading-relaxed tracking-widest">
            International
            <br />
            Typographic
            <br />
            Style
            <br />
            <span className="opacity-50">1950 — ∞</span>
          </div>
          <div className="mt-10 flex gap-2 md:mt-0">
            {ACCENTS.map((a, i) => (
              <button key={a.name} onClick={() => setAccentIdx(i)} aria-label={a.name} title={a.name} className="h-7 w-7 border-2 border-black transition-transform hover:scale-110" style={{ background: a.value, outline: i === accentIdx ? "2px solid #000" : "none", outlineOffset: 2 }} />
            ))}
          </div>
        </div>
        <div className="col-span-12 overflow-hidden p-4 md:col-span-9 md:p-8">
          <motion.h1
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="font-black leading-[0.86] tracking-[-0.06em]"
            style={{ fontSize: "clamp(3.5rem, 13vw, 11rem)" }}
          >
            Less,
            <br />
            but <span style={{ color: accent }}>aligned.</span>
          </motion.h1>
        </div>
      </section>

      {/* intro columns */}
      <section className="grid grid-cols-12 border-b-2 border-black">
        <div className="col-span-12 p-4 text-xs font-bold uppercase tracking-widest md:col-span-3 md:border-r-2 md:border-black">01 — Index</div>
        {[
          "The Swiss style emerged in the 1950s from Zürich and Basel. It champions clarity, universality and the rational organisation of information.",
          "Below is a working laboratory. Edit the specimen, move the sliders, and watch the baseline grid hold the text to its rhythm.",
          "Set the accent. Choose a ratio. Everything else stays black, white and mathematically exact.",
        ].map((p, i) => (
          <p key={i} className="col-span-12 border-t-2 border-black p-4 text-sm leading-relaxed md:col-span-3 md:border-t-0 md:border-l-0">
            <span className="mb-2 block text-3xl font-black tabular-nums" style={{ color: accent }}>
              {String(i + 1).padStart(2, "0")}
            </span>
            {p}
          </p>
        ))}
      </section>

      {/* lab */}
      <section className="grid grid-cols-12 border-b-2 border-black">
        <aside className="col-span-12 space-y-4 border-black p-4 md:col-span-3 md:border-r-2">
          <div className="text-xs font-bold uppercase tracking-widest">02 — Laboratory</div>
          <Slider label="Size" value={size} min={16} max={200} onChange={setSize} unit="px" />
          <Slider label="Leading" value={leadingRatio} min={0.8} max={2} step={0.05} onChange={setLeadingRatio} unit="×" />
          <Slider label="Tracking" value={tracking} min={-8} max={20} onChange={setTracking} unit="%" />
          <Slider label="Weight" value={weight} min={400} max={900} step={100} onChange={setWeight} unit="" />
          <div className="border-t-2 border-black pt-2">
            <div className="mb-2 text-[11px] font-bold uppercase tracking-widest">Alignment</div>
            <div className="flex gap-2">
              {(["left", "center", "right"] as const).map((a) => (
                <button key={a} onClick={() => setAlign(a)} className={`btn ${align === a ? "on" : ""}`}>
                  {a}
                </button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-2 border-t-2 border-black pt-3">
            <button onClick={() => setUpper(!upper)} className={`btn ${upper ? "on" : ""}`}>Caps</button>
            <button onClick={() => setShowBaseline(!showBaseline)} className={`btn ${showBaseline ? "on" : ""}`}>Baseline</button>
            <button onClick={() => setShowColumns(!showColumns)} className={`btn ${showColumns ? "on" : ""}`}>Columns</button>
            <button onClick={() => setInvert(!invert)} className={`btn ${invert ? "on" : ""}`}>Invert</button>
          </div>
        </aside>

        <div className="col-span-12 md:col-span-9" style={{ background: bg, color: fg, transition: "background .3s, color .3s" }}>
          <div className="relative min-h-[420px] overflow-hidden p-4 md:p-8">
            {showColumns && (
              <div className="pointer-events-none absolute inset-0 grid grid-cols-6 gap-4 px-4 md:px-8">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} style={{ background: `${accent}1a`, borderLeft: `1px solid ${accent}55`, borderRight: `1px solid ${accent}55` }} />
                ))}
              </div>
            )}
            <div className="relative">
              {showBaseline && (
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{ backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent ${lineHeight - 1}px, ${accent}88 ${lineHeight - 1}px, ${accent}88 ${lineHeight}px)` }}
                />
              )}
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                spellCheck={false}
                rows={6}
                className="tester relative block w-full resize-none overflow-hidden bg-transparent"
                style={{
                  fontSize: size,
                  lineHeight: `${lineHeight}px`,
                  letterSpacing: `${tracking / 100}em`,
                  fontWeight: weight,
                  textAlign: align,
                  textTransform: upper ? "uppercase" : "none",
                  color: "inherit",
                  fontFamily: "'Inter', sans-serif",
                  minHeight: lineHeight * 4,
                }}
                aria-label="Type specimen"
              />
            </div>
          </div>
          <div className="flex flex-wrap justify-between gap-2 border-t-2 border-black px-4 py-2 text-[11px] font-bold uppercase tracking-widest" style={{ color: fg }}>
            <span>Inter {weight}</span>
            <span>
              {size} / {lineHeight} px
            </span>
            <span>Tracking {tracking}%</span>
            <span>{text.trim().split(/\s+/).filter(Boolean).length} words · {text.length} chars</span>
          </div>
        </div>
      </section>

      {/* scale */}
      <section className="grid grid-cols-12 border-b-2 border-black">
        <aside className="col-span-12 space-y-4 border-black p-4 md:col-span-3 md:border-r-2">
          <div className="text-xs font-bold uppercase tracking-widest">03 — Modular scale</div>
          <Slider label="Base" value={base} min={12} max={24} onChange={setBase} unit="px" />
          <div className="border-t-2 border-black pt-2">
            <div className="mb-2 text-[11px] font-bold uppercase tracking-widest">Ratio</div>
            <div className="flex flex-wrap gap-2">
              {RATIOS.map((r, i) => (
                <button key={r.name} onClick={() => setRatioIdx(i)} className={`btn ${ratioIdx === i ? "on" : ""}`}>
                  {r.v}
                </button>
              ))}
            </div>
            <div className="mt-2 text-xs">{RATIOS[ratioIdx].name}</div>
          </div>
        </aside>
        <div className="col-span-12 md:col-span-9">
          {scale.map((s) => (
            <motion.div key={s.n} layout className="grid grid-cols-[72px_1fr_90px] items-baseline gap-2 border-b border-black px-4 py-2 last:border-b-0 md:px-8">
              <span className="text-[11px] font-bold uppercase tracking-widest" style={{ color: s.n === 0 ? accent : "#000" }}>
                {s.n === 0 ? "Base" : s.n > 0 ? `+${s.n}` : s.n}
              </span>
              <span className="truncate font-bold leading-tight tracking-tight" style={{ fontSize: Math.min(s.px, 140) }}>
                Hamburgefonstiv
              </span>
              <span className="text-right text-xs tabular-nums">{s.px}px</span>
            </motion.div>
          ))}
        </div>
      </section>

      {/* principles */}
      <section className="grid grid-cols-12">
        <div className="col-span-12 border-b-2 border-black p-4 text-xs font-bold uppercase tracking-widest md:col-span-3 md:border-b-0 md:border-r-2">04 — Principles</div>
        {PRINCIPLES.map(([t, d], i) => (
          <motion.div
            key={t}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className="col-span-12 border-b-2 border-black p-4 sm:col-span-6 md:col-span-3 md:border-b-0"
          >
            <div className="text-6xl font-black leading-none tracking-tighter" style={{ color: accent }}>
              {i + 1}
            </div>
            <div className="mt-6 text-xl font-black uppercase tracking-tight">{t}</div>
            <p className="mt-2 text-sm leading-relaxed">{d}</p>
          </motion.div>
        ))}
      </section>

      <footer className="flex justify-between border-t-2 border-black p-4 text-[11px] font-bold uppercase tracking-widest">
        <span>Raster — Typographic Laboratory</span>
        <span style={{ color: accent }}>●</span>
      </footer>
    </div>
  );
}
