"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Trash2, Plus, Zap, Skull } from "lucide-react";

type Task = { id: number; title: string; priority: number; done: boolean; createdAt: string };

const PRIORITIES = [
  { v: 1, label: "CHILL", color: "#3DDC84" },
  { v: 2, label: "SOON", color: "#4D9CFF" },
  { v: 3, label: "NOW!", color: "#FF4D8D" },
];

type Filter = "all" | "active" | "done";

export default function Brutalism() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState(2);
  const [filter, setFilter] = useState<Filter>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/tasks", { cache: "no-store" });
      if (!res.ok) throw new Error("load");
      setTasks(await res.json());
      setError("");
    } catch {
      setError("SERVER SAID NO. TRY AGAIN.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const add = async (e: FormEvent) => {
    e.preventDefault();
    const t = title.trim();
    if (!t) return;
    setTitle("");
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: t, priority }),
      });
      if (!res.ok) throw new Error();
      const row: Task = await res.json();
      setTasks((prev) => [row, ...prev]);
    } catch {
      setError("COULD NOT SAVE THAT ONE.");
    }
  };

  const toggle = async (task: Task) => {
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t)));
    await fetch("/api/tasks", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: task.id, done: !task.done }),
    }).catch(() => load());
  };

  const remove = async (id: number) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    await fetch(`/api/tasks?id=${id}`, { method: "DELETE" }).catch(() => load());
  };

  const clearDone = async () => {
    const done = tasks.filter((t) => t.done);
    setTasks((prev) => prev.filter((t) => !t.done));
    await Promise.all(done.map((t) => fetch(`/api/tasks?id=${t.id}`, { method: "DELETE" }))).catch(() => load());
  };

  const visible = useMemo(
    () =>
      tasks
        .filter((t) => (filter === "all" ? true : filter === "done" ? t.done : !t.done))
        .sort((a, b) => Number(a.done) - Number(b.done) || b.priority - a.priority || b.id - a.id),
    [tasks, filter],
  );

  const doneCount = tasks.filter((t) => t.done).length;
  const pct = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;

  return (
    <div className="bru min-h-full bg-[#FFE14D] text-black" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
      <style>{`
        .bru .display { font-family: 'Archivo Black', 'Space Grotesk', sans-serif; text-transform: uppercase; letter-spacing: -0.02em; }
        .bru .bx { border: 3px solid #000; box-shadow: 6px 6px 0 #000; }
        .bru .press { transition: transform .08s ease, box-shadow .08s ease; }
        .bru .press:hover { transform: translate(-2px,-2px); box-shadow: 8px 8px 0 #000; }
        .bru .press:active { transform: translate(6px,6px); box-shadow: 0 0 0 #000; }
        .bru .marquee { display:flex; width:max-content; animation: bru-marquee 22s linear infinite; }
        @keyframes bru-marquee { to { transform: translateX(-50%); } }
        .bru .stripes { background-image: repeating-linear-gradient(-45deg, #000 0 8px, transparent 8px 16px); }
        .bru input::placeholder { color: #00000070; }
      `}</style>

      {/* nav */}
      <nav className="flex items-center justify-between border-b-[3px] border-black bg-white px-4 py-3 md:px-8">
        <div className="display flex items-center gap-2 text-xl">
          <span className="grid h-9 w-9 place-items-center border-[3px] border-black bg-[#FF4D8D] text-lg">B!</span>
          BRUTAL/TODO
        </div>
        <div className="hidden gap-3 text-sm font-bold uppercase md:flex">
          {["Manifesto", "Tasks", "Rules"].map((l) => (
            <span key={l} className="cursor-default border-[3px] border-black px-3 py-1 hover:bg-black hover:text-white">
              {l}
            </span>
          ))}
        </div>
      </nav>

      {/* hero */}
      <header className="relative overflow-hidden px-4 py-10 md:px-8 md:py-16">
        <motion.div
          initial={{ rotate: -8, scale: 0.6, opacity: 0 }}
          animate={{ rotate: 6, scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 12, delay: 0.2 }}
          className="bx absolute right-6 top-6 hidden bg-[#4D9CFF] px-4 py-2 text-sm font-bold uppercase md:block"
        >
          Saved in PostgreSQL ★
        </motion.div>
        <motion.h1
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 140, damping: 14 }}
          className="display max-w-5xl text-[clamp(3rem,11vw,9rem)] leading-[0.88]"
        >
          Stop <span className="inline-block -rotate-2 border-[3px] border-black bg-[#FF4D8D] px-3 shadow-[8px_8px_0_#000]">planning.</span>
          <br />
          Start smashing.
        </motion.h1>
        <p className="mt-6 max-w-xl text-lg font-bold md:text-xl">
          A task list with zero decoration and maximum attitude. Everything you add is stored on the server — reload, it&apos;s still there.
        </p>
      </header>

      {/* marquee */}
      <div className="overflow-hidden border-y-[3px] border-black bg-black py-3 text-white">
        <div className="marquee display whitespace-nowrap text-2xl">
          {Array.from({ length: 2 }).map((_, k) => (
            <span key={k} className="flex shrink-0 gap-8 pr-8">
              {["Ship it", "★", "No rounded corners", "★", "Hard shadows only", "★", "Press the button", "★", "Finish things", "★"].map((w, i) => (
                <span key={i} className={w === "★" ? "text-[#FFE14D]" : ""}>
                  {w}
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* tool */}
      <section className="grid gap-8 px-4 py-10 md:px-8 lg:grid-cols-[1fr_340px]">
        <div>
          <form onSubmit={add} className="bx bg-white p-4 md:p-6">
            <label className="display mb-3 block text-2xl">New task</label>
            <div className="flex flex-col gap-3 md:flex-row">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={140}
                placeholder="WHAT NEEDS SMASHING?"
                className="flex-1 border-[3px] border-black bg-[#FFF8CC] px-4 py-3 text-lg font-bold uppercase outline-none focus:bg-white focus:shadow-[4px_4px_0_#000]"
              />
              <button
                type="submit"
                className="bx press display flex items-center justify-center gap-2 bg-[#3DDC84] px-6 py-3 text-lg"
              >
                <Plus size={22} strokeWidth={4} /> Add
              </button>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold uppercase">Priority:</span>
              {PRIORITIES.map((p) => (
                <button
                  type="button"
                  key={p.v}
                  onClick={() => setPriority(p.v)}
                  className="press border-[3px] border-black px-3 py-1 text-sm font-black"
                  style={{
                    background: priority === p.v ? p.color : "#fff",
                    boxShadow: priority === p.v ? "4px 4px 0 #000" : "none",
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </form>

          <div className="mt-8 flex flex-wrap items-center gap-2">
            {(["all", "active", "done"] as Filter[]).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className="press display border-[3px] border-black px-4 py-2 text-sm"
                style={{ background: filter === f ? "#000" : "#fff", color: filter === f ? "#FFE14D" : "#000" }}
              >
                {f}
              </button>
            ))}
            <button
              onClick={clearDone}
              disabled={!doneCount}
              className="press display ml-auto flex items-center gap-2 border-[3px] border-black bg-[#FF4D8D] px-4 py-2 text-sm disabled:opacity-40"
            >
              <Skull size={16} /> Nuke done
            </button>
          </div>

          {error && <div className="bx mt-4 bg-[#FF4D8D] p-3 font-bold uppercase">{error}</div>}

          <ul className="mt-6 space-y-4">
            {loading && <li className="display text-2xl">Loading the pain…</li>}
            <AnimatePresence initial={false}>
              {visible.map((t) => {
                const p = PRIORITIES.find((x) => x.v === t.priority) ?? PRIORITIES[0];
                return (
                  <motion.li
                    layout
                    key={t.id}
                    initial={{ opacity: 0, x: -60, rotate: -2 }}
                    animate={{ opacity: 1, x: 0, rotate: 0 }}
                    exit={{ opacity: 0, x: 120, rotate: 4 }}
                    transition={{ type: "spring", stiffness: 380, damping: 28 }}
                    className="bx flex items-center gap-3 bg-white p-3 md:p-4"
                    style={{ background: t.done ? "#e5e5e5" : "#fff" }}
                  >
                    <button
                      onClick={() => toggle(t)}
                      aria-label="toggle"
                      className="press grid h-10 w-10 shrink-0 place-items-center border-[3px] border-black"
                      style={{ background: t.done ? "#3DDC84" : "#fff" }}
                    >
                      {t.done && <Check strokeWidth={5} />}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className={`break-words text-lg font-bold ${t.done ? "line-through opacity-50" : ""}`}>{t.title}</div>
                      <div className="mt-1 flex items-center gap-2 text-xs font-bold uppercase">
                        <span className="border-2 border-black px-2 py-0.5" style={{ background: p.color }}>
                          {p.label}
                        </span>
                        <span className="opacity-60">#{t.id}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => remove(t.id)}
                      aria-label="delete"
                      className="press grid h-10 w-10 shrink-0 place-items-center border-[3px] border-black bg-[#FF4D8D]"
                    >
                      <Trash2 size={18} strokeWidth={3} />
                    </button>
                  </motion.li>
                );
              })}
            </AnimatePresence>
            {!loading && visible.length === 0 && (
              <li className="bx bg-white p-8 text-center">
                <Zap className="mx-auto mb-2" size={36} strokeWidth={3} />
                <div className="display text-2xl">Nothing here.</div>
                <div className="font-bold">Add something above and smash it.</div>
              </li>
            )}
          </ul>
        </div>

        {/* sidebar */}
        <aside className="space-y-6">
          <div className="bx bg-white p-5">
            <div className="display text-xl">Progress</div>
            <div className="display mt-2 text-7xl leading-none">{pct}%</div>
            <div className="bx mt-4 h-8 bg-white !shadow-none">
              <motion.div
                className="stripes h-full border-r-[3px] border-black bg-[#3DDC84]"
                animate={{ width: `${pct}%` }}
                transition={{ type: "spring", stiffness: 120, damping: 18 }}
              />
            </div>
            <div className="mt-3 text-sm font-bold uppercase">
              {doneCount} done / {tasks.length - doneCount} left
            </div>
          </div>

          <div className="bx bg-[#4D9CFF] p-5">
            <div className="display text-xl">The rules</div>
            <ol className="mt-3 space-y-2 font-bold">
              {["Borders are 3px. Always.", "Shadows are hard. Never blurry.", "Buttons physically press down.", "Colors fight each other. Good."].map((r, i) => (
                <li key={r} className="flex gap-3">
                  <span className="display grid h-7 w-7 shrink-0 place-items-center border-[3px] border-black bg-white text-sm">{i + 1}</span>
                  {r}
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </section>

      <footer className="display border-t-[3px] border-black bg-black px-4 py-6 text-center text-xl text-[#FFE14D]">
        Made loud. Built with Next.js + Drizzle + Postgres.
      </footer>
    </div>
  );
}
