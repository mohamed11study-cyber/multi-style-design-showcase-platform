"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Maximize2, Minimize2, Minus, Plus, Trash2, X } from "lucide-react";

type Entry = { id: number; title: string; body: string; words: number; createdAt: string };

const countWords = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const dateFmt = (d: string | Date) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

const PROMPTS = [
  "What did the morning look like before anyone else saw it?",
  "Describe a room you have never forgotten.",
  "Write about something you almost said.",
  "What is quietly changing in your life?",
  "Name three small things that deserved more attention today.",
];

const ease = [0.22, 1, 0.36, 1] as const;

const Reveal = ({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) => (
  <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 1.4, delay, ease }} className={className}>
    {children}
  </motion.div>
);

export default function Editorial() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [focus, setFocus] = useState(false);
  const [fontSize, setFontSize] = useState(22);
  const [reading, setReading] = useState<Entry | null>(null);
  const [promptIdx, setPromptIdx] = useState(0);
  const [toast, setToast] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/journal", { cache: "no-store" });
      if (res.ok) setEntries(await res.json());
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    load();
    const draft = localStorage.getItem("ed-draft");
    if (draft) {
      try {
        const d = JSON.parse(draft) as { title: string; body: string };
        setTitle(d.title);
        setBody(d.body);
      } catch {
        /* ignore corrupt draft */
      }
    }
  }, [load]);

  useEffect(() => {
    const t = setTimeout(() => localStorage.setItem("ed-draft", JSON.stringify({ title, body })), 400);
    return () => clearTimeout(t);
  }, [title, body]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const words = useMemo(() => countWords(body), [body]);
  const minutes = Math.max(1, Math.round(words / 220));

  const save = async () => {
    if (!body.trim() || saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/journal", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, body }) });
      if (res.ok) {
        const row: Entry = await res.json();
        setEntries((p) => [row, ...p]);
        setTitle("");
        setBody("");
        localStorage.removeItem("ed-draft");
        setToast("Entry filed in the archive.");
        setFocus(false);
      } else setToast("The archive could not be reached.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id: number) => {
    setEntries((p) => p.filter((e) => e.id !== id));
    setReading(null);
    await fetch(`/api/journal?id=${id}`, { method: "DELETE" }).catch(() => load());
  };

  const editor = (
    <>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Untitled"
        maxLength={120}
        className="w-full border-0 bg-transparent text-4xl font-light italic tracking-tight text-[#1a1a1a] outline-none placeholder:text-[#1a1a1a]/25 md:text-6xl"
        style={{ fontFamily: "'Playfair Display', serif" }}
      />
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Begin where you are…"
        className="mt-8 w-full resize-none border-0 bg-transparent leading-[1.8] text-[#1a1a1a] outline-none placeholder:text-[#1a1a1a]/30"
        style={{ fontFamily: "'Cormorant Garamond', serif", fontSize, minHeight: focus ? "60vh" : 320 }}
      />
    </>
  );

  const bar = (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#1a1a1a]/15 pt-4 text-[11px] uppercase tracking-[0.25em] text-[#1a1a1a]/60">
      <span>
        {words} words · {minutes} min read
      </span>
      <span className="flex items-center gap-4">
        <button onClick={() => setFontSize((s) => Math.max(16, s - 2))} aria-label="Smaller" className="transition hover:text-[#8a6f47]">
          <Minus size={14} />
        </button>
        <span className="tabular-nums">{fontSize}px</span>
        <button onClick={() => setFontSize((s) => Math.min(36, s + 2))} aria-label="Larger" className="transition hover:text-[#8a6f47]">
          <Plus size={14} />
        </button>
        <button onClick={() => setFocus(!focus)} className="flex items-center gap-2 transition hover:text-[#8a6f47]">
          {focus ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          {focus ? "Leave focus" : "Focus"}
        </button>
        <button onClick={save} disabled={!body.trim() || saving} className="border border-[#1a1a1a] px-5 py-2 tracking-[0.3em] transition duration-700 hover:bg-[#1a1a1a] hover:text-[#f6f2ea] disabled:opacity-30">
          {saving ? "Filing…" : "File entry"}
        </button>
      </span>
    </div>
  );

  return (
    <div className="ed min-h-full bg-[#f6f2ea] text-[#1a1a1a]" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
      <style>{`
        .ed .dropcap::first-letter { font-family:'Playfair Display',serif; float:left; font-size:5.2em; line-height:.8; padding:.08em .12em 0 0; color:#8a6f47; }
        .ed .link { background-image: linear-gradient(#1a1a1a,#1a1a1a); background-size: 0 1px; background-position: 0 100%; background-repeat:no-repeat; transition: background-size .8s cubic-bezier(.22,1,.36,1); }
        .ed .link:hover { background-size: 100% 1px; }
      `}</style>

      {/* masthead */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 pt-8 text-[11px] uppercase tracking-[0.35em] text-[#1a1a1a]/60 md:px-12">
        <span>{dateFmt(new Date())}</span>
        <span className="hidden gap-8 md:flex">
          <span className="link cursor-default">Essays</span>
          <span className="link cursor-default">Desk</span>
          <span className="link cursor-default">Archive</span>
        </span>
        <span>Vol. IV</span>
      </header>

      <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 2 }} className="mx-auto max-w-5xl px-6 pb-24 pt-20 text-center md:pt-32">
        <div className="text-xs uppercase tracking-[0.6em] text-[#8a6f47]">A journal for the unhurried</div>
        <h1 className="mt-8 text-[clamp(3.5rem,11vw,9rem)] font-light italic leading-[0.9] tracking-tight" style={{ fontFamily: "'Playfair Display', serif" }}>
          The Quiet
          <br />
          Hour
        </h1>
        <div className="mx-auto my-12 h-16 w-px bg-[#1a1a1a]/40" />
        <p className="mx-auto max-w-xl text-2xl font-light leading-relaxed text-[#1a1a1a]/75 md:text-3xl">
          Some thoughts only arrive when the room is still. This is a place to meet them.
        </p>
      </motion.section>

      {/* essay */}
      <section className="mx-auto grid max-w-5xl gap-16 px-6 pb-32 md:grid-cols-[1fr_2fr] md:px-12">
        <Reveal>
          <div className="text-xs uppercase tracking-[0.4em] text-[#8a6f47]">Essay — I</div>
          <h2 className="mt-4 text-4xl italic" style={{ fontFamily: "'Playfair Display', serif" }}>
            On slowness
          </h2>
        </Reveal>
        <Reveal delay={0.2}>
          <p className="dropcap text-xl leading-[1.9] text-[#1a1a1a]/85 md:text-2xl">
            There is a kind of luxury that cannot be purchased: the freedom to take the long way. To write a sentence and let it sit. To leave white space on the page the way a good host leaves a chair empty — as an invitation. We have forgotten that margins are not wasted; they are the pause in which meaning breathes.
          </p>
          <p className="mt-8 text-xl leading-[1.9] text-[#1a1a1a]/70 md:text-2xl">
            Below is a desk. Nothing on it moves unless you move it. Write a few lines, and file them away — they will be waiting, exactly as you left them.
          </p>
        </Reveal>
      </section>

      <div className="mx-auto h-px max-w-5xl bg-[#1a1a1a]/15" />

      {/* writing desk */}
      <section className="mx-auto max-w-4xl px-6 py-28 md:px-12">
        <Reveal>
          <div className="flex items-end justify-between">
            <div>
              <div className="text-xs uppercase tracking-[0.4em] text-[#8a6f47]">The writing desk</div>
              <div className="mt-3 max-w-md text-lg italic text-[#1a1a1a]/60">“{PROMPTS[promptIdx]}”</div>
            </div>
            <button onClick={() => setPromptIdx((i) => (i + 1) % PROMPTS.length)} className="link text-[11px] uppercase tracking-[0.3em]">
              Another prompt
            </button>
          </div>
        </Reveal>
        {!focus && (
          <Reveal delay={0.15} className="mt-12">
            {editor}
            {bar}
          </Reveal>
        )}
        {focus && <div className="mt-12 h-[420px]" />}
      </section>

      <div className="mx-auto h-px max-w-5xl bg-[#1a1a1a]/15" />

      {/* archive */}
      <section className="mx-auto max-w-4xl px-6 py-28 md:px-12">
        <Reveal>
          <div className="text-xs uppercase tracking-[0.4em] text-[#8a6f47]">The archive</div>
          <h2 className="mt-4 text-5xl font-light italic" style={{ fontFamily: "'Playfair Display', serif" }}>
            Pages kept
          </h2>
        </Reveal>
        <ul className="mt-14 divide-y divide-[#1a1a1a]/15 border-y border-[#1a1a1a]/15">
          {!loaded && <li className="py-10 text-center italic text-[#1a1a1a]/50">Opening the cabinet…</li>}
          {loaded && entries.length === 0 && <li className="py-14 text-center text-xl italic text-[#1a1a1a]/50">The archive is empty. The first page is yours.</li>}
          <AnimatePresence initial={false}>
            {entries.map((e) => (
              <motion.li key={e.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.9, ease }}>
                <button onClick={() => setReading(e)} className="group flex w-full items-baseline gap-6 py-7 text-left">
                  <span className="w-28 shrink-0 text-[11px] uppercase tracking-[0.25em] text-[#1a1a1a]/50">{dateFmt(e.createdAt)}</span>
                  <span className="min-w-0 flex-1">
                    <span className="link block truncate text-3xl italic" style={{ fontFamily: "'Playfair Display', serif" }}>
                      {e.title}
                    </span>
                    <span className="mt-2 block truncate text-lg text-[#1a1a1a]/55">{e.body}</span>
                  </span>
                  <span className="hidden shrink-0 text-[11px] uppercase tracking-[0.25em] text-[#8a6f47] sm:block">{e.words} words</span>
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </section>

      <footer className="pb-16 text-center text-[11px] uppercase tracking-[0.5em] text-[#1a1a1a]/40">— fin —</footer>

      {/* focus mode */}
      <AnimatePresence>
        {focus && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }} className="fixed inset-0 z-50 overflow-y-auto bg-[#f6f2ea]">
            <div className="mx-auto max-w-3xl px-6 py-20">
              {editor}
              {bar}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* reader */}
      <AnimatePresence>
        {reading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }} className="fixed inset-0 z-50 overflow-y-auto bg-[#f6f2ea]/97 backdrop-blur-sm">
            <div className="mx-auto max-w-2xl px-6 py-20">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.3em] text-[#1a1a1a]/60">
                <span>{dateFmt(reading.createdAt)}</span>
                <span className="flex items-center gap-6">
                  <button onClick={() => remove(reading.id)} className="flex items-center gap-2 transition hover:text-[#a33]">
                    <Trash2 size={14} /> Discard
                  </button>
                  <button onClick={() => setReading(null)} aria-label="Close" className="transition hover:text-[#8a6f47]">
                    <X size={18} />
                  </button>
                </span>
              </div>
              <h2 className="mt-16 text-5xl font-light italic leading-tight md:text-6xl" style={{ fontFamily: "'Playfair Display', serif" }}>
                {reading.title}
              </h2>
              <div className="my-10 h-px w-16 bg-[#8a6f47]" />
              <p className="dropcap whitespace-pre-wrap text-2xl leading-[1.9] text-[#1a1a1a]/85">{reading.body}</p>
              <div className="mt-16 text-[11px] uppercase tracking-[0.3em] text-[#1a1a1a]/40">{reading.words} words</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }} className="fixed bottom-8 left-1/2 z-[60] -translate-x-1/2 bg-[#1a1a1a] px-6 py-3 text-xs uppercase tracking-[0.3em] text-[#f6f2ea]">
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
