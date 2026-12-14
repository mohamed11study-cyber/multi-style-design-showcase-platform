"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, LayoutGrid, X, Sparkles } from "lucide-react";
import { SITES } from "@/lib/sites";

function SiteLoading() {
  return (
    <div className="absolute inset-0 grid place-items-center bg-[#09090b]">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-zinc-100" />
    </div>
  );
}


const COMPONENTS: Record<string, ComponentType> = {
  brutalism: dynamic(() => import("./sites/Brutalism"), { ssr: false, loading: SiteLoading }),
  glass: dynamic(() => import("./sites/Glass"), { ssr: false, loading: SiteLoading }),
  swiss: dynamic(() => import("./sites/Swiss"), { ssr: false, loading: SiteLoading }),
  cyber: dynamic(() => import("./sites/Cyber"), { ssr: false, loading: SiteLoading }),
  editorial: dynamic(() => import("./sites/Editorial"), { ssr: false, loading: SiteLoading }),
  bento: dynamic(() => import("./sites/Bento"), { ssr: false, loading: SiteLoading }),
  clay: dynamic(() => import("./sites/Clay"), { ssr: false, loading: SiteLoading }),
  retro: dynamic(() => import("./sites/RetroOS"), { ssr: false, loading: SiteLoading }),
  organic: dynamic(() => import("./sites/Organic"), { ssr: false, loading: SiteLoading }),
  mono: dynamic(() => import("./sites/Mono"), { ssr: false, loading: SiteLoading }),
};

function indexFromHash(): number {
  if (typeof window === "undefined") return 0;
  const id = window.location.hash.replace("#", "");
  const i = SITES.findIndex((s) => s.id === id);
  return i >= 0 ? i : 0;
}

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  if (!el) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
}

export default function Hub() {
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [overview, setOverview] = useState(false);
  const indexRef = useRef(0);
  const tabsRef = useRef<HTMLDivElement>(null);

  const apply = useCallback((next: number) => {
    if (next === indexRef.current) return;
    setDir(next > indexRef.current ? 1 : -1);
    indexRef.current = next;
    setIndex(next);
  }, []);

  const go = useCallback((next: number) => {
    const n = (next + SITES.length) % SITES.length;
    window.location.hash = SITES[n].id;
    setOverview(false);
  }, []);

  useEffect(() => {
    const init = indexFromHash();
    indexRef.current = init;
    setIndex(init);
    const onHash = () => apply(indexFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [apply]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOverview(false);
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOverview((v) => !v);
        return;
      }
      if (e.altKey && e.key === "ArrowRight") go(indexRef.current + 1);
      if (e.altKey && e.key === "ArrowLeft") go(indexRef.current - 1);
      if (!e.altKey && !e.ctrlKey && !e.metaKey && !isTyping(e.target) && e.shiftKey && /^Digit[0-9]$/.test(e.code)) {
        const n = e.code === "Digit0" ? 9 : Number(e.code.slice(5)) - 1;
        go(n);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  useEffect(() => {
    const el = tabsRef.current?.querySelector<HTMLElement>(`[data-tab="${index}"]`);
    el?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [index]);

  const site = SITES[index];
  const Active = COMPONENTS[site.id];

  return (
    <div className="flex h-dvh flex-col bg-[#09090b] text-zinc-100" dir="rtl">
      {/* ───────── Navigation bar ───────── */}
      <header className="relative z-40 flex h-14 shrink-0 items-center gap-3 border-b border-white/10 bg-[#09090b]/95 px-3 backdrop-blur md:px-5">
        <button
          onClick={() => setOverview(true)}
          className="group flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold tracking-wide text-zinc-200 transition hover:bg-white/10"
          aria-label="نظرة عامة على جميع التجارب"
        >
          <Sparkles size={14} className="text-amber-300 transition group-hover:rotate-12" />
          <span dir="ltr" className="font-[family-name:var(--font-mono,monospace)]">
            TEN<span className="text-zinc-500">/</span>STYLES
          </span>
        </button>

        <div
          ref={tabsRef}
          dir="ltr"
          className="hub-scroll flex min-w-0 flex-1 items-center gap-1 overflow-x-auto"
          role="tablist"
        >
          {SITES.map((s, i) => {
            const active = i === index;
            return (
              <button
                key={s.id}
                data-tab={i}
                role="tab"
                aria-selected={active}
                onClick={() => go(i)}
                className={`relative flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors ${
                  active ? "text-zinc-950" : "text-zinc-400 hover:text-zinc-100"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="hub-pill"
                    className="absolute inset-0 rounded-full"
                    style={{ background: s.accent }}
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative z-10 tabular-nums opacity-70">{String(s.index).padStart(2, "0")}</span>
                <span className={`relative z-10 ${active ? "inline" : "hidden lg:inline"}`}>{s.short}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => go(index + 1)}
            className="grid h-8 w-8 place-items-center rounded-full border border-white/10 text-zinc-300 transition hover:bg-white/10"
            aria-label="التالي"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            onClick={() => go(index - 1)}
            className="grid h-8 w-8 place-items-center rounded-full border border-white/10 text-zinc-300 transition hover:bg-white/10"
            aria-label="السابق"
          >
            <ChevronRight size={16} />
          </button>
          <button
            onClick={() => setOverview(true)}
            className="grid h-8 w-8 place-items-center rounded-full border border-white/10 text-zinc-300 transition hover:bg-white/10"
            aria-label="نظرة عامة"
          >
            <LayoutGrid size={15} />
          </button>
        </div>
      </header>

      {/* ───────── Info strip ───────── */}
      <div className="hidden h-7 shrink-0 items-center justify-between border-b border-white/5 bg-black px-5 text-[11px] text-zinc-500 md:flex">
        <span className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: site.accent }} />
          <b className="font-semibold text-zinc-300">{site.arabic}</b>
          <span>— {site.description}</span>
        </span>
        <span className="flex items-center gap-4">
          <span>الأداة: {site.tool}</span>
          <span dir="ltr" className="font-mono text-zinc-600">
            Alt+←/→ · Ctrl+K
          </span>
        </span>
      </div>

      {/* ───────── Stage ───────── */}
      <main className="relative min-h-0 flex-1 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={site.id}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1, transition: { duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] } }}
            exit={{ opacity: 0, transition: { duration: 0.22 } }}
          >
            <div className="site-frame" data-site={site.id}>
              <div className="site-scroll">
                <Active />
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* sweeping curtain */}
        <motion.div
          key={`curtain-${site.id}-${dir}`}
          className="pointer-events-none absolute inset-0 z-30 grid place-items-center"
          style={{ background: site.accent }}
          initial={{ x: dir > 0 ? "-101%" : "101%" }}
          animate={{ x: ["" + (dir > 0 ? "-101%" : "101%"), "0%", dir > 0 ? "101%" : "-101%"] }}
          transition={{ duration: 0.8, times: [0, 0.42, 1], ease: [0.76, 0, 0.24, 1] }}
        >
          <span
            dir="ltr"
            className="text-4xl font-black uppercase tracking-tight md:text-7xl"
            style={{ color: "#000", fontFamily: site.font }}
          >
            {site.name}
          </span>
        </motion.div>
      </main>

      {/* ───────── Overview ───────── */}
      <AnimatePresence>
        {overview && (
          <motion.div
            className="fixed inset-0 z-50 overflow-y-auto bg-black/85 p-4 backdrop-blur-xl md:p-10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOverview(false)}
          >
            <div className="mx-auto max-w-6xl" onClick={(e) => e.stopPropagation()}>
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-semibold md:text-4xl">عشر تجارب تصميمية</h1>
                  <p className="mt-1 text-sm text-zinc-400">كل تجربة موقع مصغّر مستقل بنظام تصميم وخطوط وأداة تفاعلية خاصة به.</p>
                </div>
                <button
                  onClick={() => setOverview(false)}
                  className="grid h-10 w-10 place-items-center rounded-full border border-white/15 hover:bg-white/10"
                  aria-label="إغلاق"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5" dir="ltr">
                {SITES.map((s, i) => (
                  <motion.button
                    key={s.id}
                    onClick={() => go(i)}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.03 * i, duration: 0.4 }}
                    whileHover={{ y: -6, rotate: i % 2 ? 1 : -1 }}
                    whileTap={{ scale: 0.97 }}
                    className="relative flex aspect-[4/5] flex-col justify-between overflow-hidden rounded-2xl p-4 text-left"
                    style={{
                      background: s.bg,
                      color: s.fg,
                      fontFamily: s.font,
                      outline: i === index ? `3px solid ${s.accent}` : "none",
                      outlineOffset: 3,
                    }}
                  >
                    <span className="text-5xl font-black leading-none opacity-90" style={{ color: s.accent }}>
                      {String(s.index).padStart(2, "0")}
                    </span>
                    <div>
                      <div className="text-base font-bold leading-tight">{s.name}</div>
                      <div dir="rtl" className="mt-2 text-[11px] leading-relaxed opacity-70" style={{ fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}>
                        {s.tool}
                      </div>
                    </div>
                    <span
                      className="absolute -right-6 -top-6 h-20 w-20 rounded-full opacity-40"
                      style={{ background: s.accent }}
                    />
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
