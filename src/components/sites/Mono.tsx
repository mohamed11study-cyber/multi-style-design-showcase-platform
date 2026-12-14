"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Braces, Check, Clock, Copy, Fingerprint, Hash, Regex, Binary } from "lucide-react";

type ToolId = "json" | "base64" | "regex" | "hash" | "misc";

const TOOLS: { id: ToolId; label: string; icon: ReactNode; key: string }[] = [
  { id: "json", label: "JSON", icon: <Braces size={15} />, key: "01" },
  { id: "base64", label: "Base64", icon: <Binary size={15} />, key: "02" },
  { id: "regex", label: "Regex", icon: <Regex size={15} />, key: "03" },
  { id: "hash", label: "Hash", icon: <Hash size={15} />, key: "04" },
  { id: "misc", label: "UUID / Time", icon: <Fingerprint size={15} />, key: "05" },
];

const bytes = (s: string) => new TextEncoder().encode(s).length;

function CopyBtn({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          const ta = document.createElement("textarea");
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
        }
        setOk(true);
        setTimeout(() => setOk(false), 1200);
      }}
      className="flex items-center gap-1.5 border border-[#2a2a2a] px-2.5 py-1 text-[11px] uppercase tracking-wider text-[#a3a3a3] transition hover:border-[#737373] hover:text-white"
    >
      {ok ? <Check size={12} /> : <Copy size={12} />}
      {ok ? "Copied" : "Copy"}
    </button>
  );
}

function Pane({ title, right, children, className = "" }: { title: string; right?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={`flex min-h-0 flex-col border border-[#262626] bg-[#111]/90 ${className}`}>
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-[#262626] px-3 text-[11px] uppercase tracking-[0.2em] text-[#737373]">
        <span>{title}</span>
        <span className="flex items-center gap-2">{right}</span>
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </div>
  );
}

const Btn = ({ children, onClick, active }: { children: ReactNode; onClick: () => void; active?: boolean }) => (
  <button onClick={onClick} className={`border px-3 py-1.5 text-xs uppercase tracking-wider transition ${active ? "border-[#d4d4d4] bg-[#d4d4d4] text-black" : "border-[#2a2a2a] text-[#a3a3a3] hover:border-[#737373] hover:text-white"}`}>
    {children}
  </button>
);

const area = "h-full min-h-[220px] w-full resize-none bg-transparent p-3 text-[13px] leading-relaxed text-[#d4d4d4] outline-none placeholder:text-[#404040]";

/* ───── JSON ───── */
const sortKeys = (v: unknown): unknown => {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b)).map(([k, x]) => [k, sortKeys(x)]));
  return v;
};
const depthOf = (v: unknown): number => (v && typeof v === "object" ? 1 + Math.max(0, ...Object.values(v as object).map(depthOf)) : 0);
const countKeys = (v: unknown): number => (v && typeof v === "object" ? Object.entries(v as object).reduce((n, [, x]) => n + (Array.isArray(v) ? 0 : 1) + countKeys(x), 0) : 0);

function JsonTool() {
  const [input, setInput] = useState('{"name":"mono-kit","version":"1.0.0","tags":["data","tools","grayscale"],"config":{"theme":"charcoal","grid":{"dots":true,"size":20}},"active":true}');
  const [output, setOutput] = useState("");
  const [indent, setIndent] = useState(2);
  const [error, setError] = useState("");

  const parsed = useMemo(() => {
    try {
      return { ok: true as const, v: JSON.parse(input) as unknown };
    } catch (e) {
      return { ok: false as const, msg: (e as Error).message };
    }
  }, [input]);

  const errInfo = useMemo(() => {
    if (parsed.ok || !input.trim()) return "";
    const m = /position (\d+)/.exec(parsed.msg);
    if (!m) return parsed.msg;
    const pos = Number(m[1]);
    const before = input.slice(0, pos);
    const line = before.split("\n").length;
    const col = pos - before.lastIndexOf("\n");
    return `${parsed.msg.split(" in JSON")[0]} — line ${line}, col ${col}`;
  }, [parsed, input]);

  const act = (kind: "format" | "min" | "sort") => {
    if (!parsed.ok) {
      setError(errInfo || "Invalid JSON");
      setOutput("");
      return;
    }
    setError("");
    const v = kind === "sort" ? sortKeys(parsed.v) : parsed.v;
    setOutput(kind === "min" ? JSON.stringify(v) : JSON.stringify(v, null, indent));
  };

  useEffect(() => {
    if (parsed.ok) {
      setError("");
      setOutput(JSON.stringify(parsed.v, null, indent));
    }
  }, [parsed, indent]);

  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Btn onClick={() => act("format")}>Format</Btn>
        <Btn onClick={() => act("min")}>Minify</Btn>
        <Btn onClick={() => act("sort")}>Sort keys</Btn>
        <span className="ml-2 text-xs text-[#737373]">indent</span>
        {[2, 4].map((n) => (
          <Btn key={n} active={indent === n} onClick={() => setIndent(n)}>
            {n}
          </Btn>
        ))}
        <div className={`ml-auto flex items-center gap-2 text-xs ${parsed.ok ? "text-[#a3a3a3]" : "text-white"}`}>
          <span className={`h-2 w-2 ${parsed.ok ? "bg-[#d4d4d4]" : "animate-pulse bg-[#525252]"}`} />
          {parsed.ok ? "VALID" : input.trim() ? "INVALID" : "EMPTY"}
        </div>
      </div>
      <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-2">
        <Pane title="Input" right={<span className="normal-case tracking-normal">{bytes(input)} B</span>}>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} placeholder="Paste JSON…" className={area} />
        </Pane>
        <Pane title="Output" right={<CopyBtn text={output} />}>
          {error || (!parsed.ok && input.trim()) ? <div className="p-3 text-[13px] text-[#a3a3a3]">⚠ {error || errInfo}</div> : <textarea readOnly value={output} className={area} />}
        </Pane>
      </div>
      <div className="grid grid-cols-2 gap-px border border-[#262626] bg-[#262626] text-center md:grid-cols-4">
        {[
          ["Type", parsed.ok ? (Array.isArray(parsed.v) ? "array" : typeof parsed.v) : "—"],
          ["Keys", parsed.ok ? countKeys(parsed.v) : "—"],
          ["Depth", parsed.ok ? depthOf(parsed.v) : "—"],
          ["Output", `${bytes(output)} B`],
        ].map(([k, v]) => (
          <div key={String(k)} className="bg-[#0f0f0f] py-2">
            <div className="text-[10px] uppercase tracking-[0.2em] text-[#525252]">{k}</div>
            <div className="text-lg text-[#e5e5e5] tabular-nums">{v}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ───── Base64 ───── */
function Base64Tool() {
  const [mode, setMode] = useState<"enc" | "dec">("enc");
  const [urlSafe, setUrlSafe] = useState(false);
  const [input, setInput] = useState("Monochrome is a state of mind. 灰色 ✓");

  const { out, err } = useMemo(() => {
    try {
      if (mode === "enc") {
        const bin = String.fromCharCode(...new TextEncoder().encode(input));
        let b = btoa(bin);
        if (urlSafe) b = b.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
        return { out: b, err: "" };
      }
      let s = input.trim().replace(/-/g, "+").replace(/_/g, "/");
      while (s.length % 4) s += "=";
      const bin = atob(s);
      const arr = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      return { out: new TextDecoder("utf-8", { fatal: true }).decode(arr), err: "" };
    } catch {
      return { out: "", err: "Input is not valid Base64 / UTF-8." };
    }
  }, [input, mode, urlSafe]);

  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Btn active={mode === "enc"} onClick={() => setMode("enc")}>Encode</Btn>
        <Btn active={mode === "dec"} onClick={() => setMode("dec")}>Decode</Btn>
        <Btn active={urlSafe} onClick={() => setUrlSafe(!urlSafe)}>URL-safe</Btn>
        <Btn onClick={() => { setInput(out); setMode(mode === "enc" ? "dec" : "enc"); }}>⇄ Swap</Btn>
      </div>
      <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-2">
        <Pane title={mode === "enc" ? "Plain text" : "Base64"} right={<span className="normal-case tracking-normal">{bytes(input)} B</span>}>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} className={area} />
        </Pane>
        <Pane title={mode === "enc" ? "Base64" : "Plain text"} right={<CopyBtn text={out} />}>
          {err ? <div className="p-3 text-[13px] text-[#a3a3a3]">⚠ {err}</div> : <textarea readOnly value={out} className={area} />}
        </Pane>
      </div>
    </div>
  );
}

/* ───── Regex ───── */
function RegexTool() {
  const [pattern, setPattern] = useState("(\\w+)@(\\w+)\\.com");
  const [flags, setFlags] = useState("gi");
  const [text, setText] = useState("Contact: ada@analytical.com, grace@navy.com\nAlso reach linus@kernel.org or ken@bell.com.");

  const result = useMemo(() => {
    if (!pattern) return { err: "", matches: [] as RegExpMatchArray[] };
    try {
      const re = new RegExp(pattern, flags);
      const matches: RegExpMatchArray[] = [];
      if (flags.includes("g")) {
        for (const m of text.matchAll(re)) {
          matches.push(m);
          if (matches.length >= 500) break;
        }
      } else {
        const m = re.exec(text);
        if (m) matches.push(m);
      }
      return { err: "", matches };
    } catch (e) {
      return { err: (e as Error).message, matches: [] };
    }
  }, [pattern, flags, text]);

  const segments = useMemo(() => {
    const segs: { t: string; hit: boolean }[] = [];
    let i = 0;
    for (const m of result.matches) {
      const idx = m.index ?? 0;
      if (!m[0]) continue;
      if (idx > i) segs.push({ t: text.slice(i, idx), hit: false });
      segs.push({ t: m[0], hit: true });
      i = idx + m[0].length;
    }
    if (i < text.length) segs.push({ t: text.slice(i), hit: false });
    return segs;
  }, [result.matches, text]);

  const toggle = (f: string) => setFlags((p) => (p.includes(f) ? p.replace(f, "") : p + f));

  return (
    <div className="flex h-full flex-col gap-3">
      <div className={`flex items-center border bg-[#111] ${result.err ? "border-[#737373]" : "border-[#262626]"}`}>
        <span className="px-3 text-[#525252]">/</span>
        <input value={pattern} onChange={(e) => setPattern(e.target.value)} spellCheck={false} className="min-w-0 flex-1 bg-transparent py-2.5 text-sm text-white outline-none" placeholder="pattern" />
        <span className="px-1 text-[#525252]">/</span>
        <span className="pr-3 text-sm text-[#a3a3a3]">{flags}</span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {[
          ["g", "global"],
          ["i", "ignore case"],
          ["m", "multiline"],
          ["s", "dotAll"],
          ["u", "unicode"],
        ].map(([f, l]) => (
          <Btn key={f} active={flags.includes(f)} onClick={() => toggle(f)}>
            {f} · {l}
          </Btn>
        ))}
        <span className="ml-auto text-xs text-[#a3a3a3]">{result.err ? `⚠ ${result.err}` : `${result.matches.length} match${result.matches.length === 1 ? "" : "es"}`}</span>
      </div>
      <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-2">
        <Pane title="Test string">
          <textarea value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} className={area} />
        </Pane>
        <Pane title="Highlight + groups" className="overflow-hidden">
          <div className="h-full max-h-[420px] overflow-auto p-3 text-[13px] leading-relaxed">
            <pre className="whitespace-pre-wrap break-words text-[#737373]">
              {segments.map((s, i) => (s.hit ? <mark key={i} className="bg-[#d4d4d4] px-px text-black">{s.t}</mark> : <span key={i}>{s.t}</span>))}
            </pre>
            <div className="mt-4 space-y-2 border-t border-[#262626] pt-3">
              {result.matches.slice(0, 40).map((m, i) => (
                <div key={i} className="text-xs text-[#a3a3a3]">
                  <span className="text-[#525252]">#{i + 1} @{m.index}</span> <span className="text-white">{JSON.stringify(m[0])}</span>
                  {m.slice(1).map((g, j) => (
                    <span key={j} className="ml-3 text-[#737373]">
                      ${j + 1}={JSON.stringify(g ?? null)}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </Pane>
      </div>
    </div>
  );
}

/* ───── Hash ───── */
const ALGOS = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"] as const;

function HashTool() {
  const [input, setInput] = useState("hello, monochrome");
  const [hashes, setHashes] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const data = new TextEncoder().encode(input);
      const out: Record<string, string> = {};
      for (const a of ALGOS) {
        const buf = await crypto.subtle.digest(a, data);
        out[a] = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
      }
      if (!cancelled) setHashes(out);
    })();
    return () => {
      cancelled = true;
    };
  }, [input]);

  return (
    <div className="flex h-full flex-col gap-3">
      <Pane title="Input" right={<span className="normal-case tracking-normal">{bytes(input)} B</span>} className="h-48">
        <textarea value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} className={`${area} !min-h-0`} />
      </Pane>
      <div className="space-y-2">
        {ALGOS.map((a) => (
          <div key={a} className="flex items-center gap-3 border border-[#262626] bg-[#111]/90 p-3">
            <span className="w-20 shrink-0 text-[11px] uppercase tracking-[0.2em] text-[#737373]">{a}</span>
            <code className="min-w-0 flex-1 break-all text-[12px] text-[#e5e5e5]">{hashes[a] ?? "…"}</code>
            <CopyBtn text={hashes[a] ?? ""} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ───── Misc ───── */
function MiscTool() {
  const [uuids, setUuids] = useState<string[]>([]);
  const [ts, setTs] = useState("");
  const [iso, setIso] = useState("");

  useEffect(() => {
    setUuids(Array.from({ length: 5 }, () => crypto.randomUUID()));
    setTs(String(Math.floor(Date.now() / 1000)));
  }, []);

  const asDate = useMemo(() => {
    const n = Number(ts);
    if (!ts.trim() || Number.isNaN(n)) return null;
    const d = new Date(ts.length > 11 ? n : n * 1000);
    return Number.isNaN(d.getTime()) ? null : d;
  }, [ts]);

  const isoParsed = useMemo(() => {
    const d = new Date(iso);
    return iso && !Number.isNaN(d.getTime()) ? d : null;
  }, [iso]);

  return (
    <div className="grid h-full gap-3 lg:grid-cols-2">
      <Pane title="UUID v4" right={<Btn onClick={() => setUuids(Array.from({ length: 5 }, () => crypto.randomUUID()))}>Regenerate</Btn>}>
        <div className="space-y-px p-3">
          {uuids.map((u) => (
            <div key={u} className="flex items-center justify-between gap-3 border-b border-[#1c1c1c] py-2.5 text-[13px] text-[#e5e5e5]">
              <code className="truncate">{u}</code>
              <CopyBtn text={u} />
            </div>
          ))}
        </div>
      </Pane>
      <Pane title="Timestamp" right={<Btn onClick={() => setTs(String(Math.floor(Date.now() / 1000)))}>Now</Btn>}>
        <div className="space-y-4 p-3 text-[13px]">
          <label className="block">
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#737373]">Unix (s or ms)</span>
            <input value={ts} onChange={(e) => setTs(e.target.value)} className="mt-1 w-full border border-[#262626] bg-[#0c0c0c] px-3 py-2 text-white outline-none focus:border-[#737373]" />
          </label>
          <div className="space-y-1 text-[#a3a3a3]">
            <div>ISO&nbsp;&nbsp;{asDate ? asDate.toISOString() : "—"}</div>
            <div>UTC&nbsp;&nbsp;{asDate ? asDate.toUTCString() : "—"}</div>
            <div>LOCAL {asDate ? asDate.toLocaleString() : "—"}</div>
          </div>
          <label className="block border-t border-[#262626] pt-4">
            <span className="text-[11px] uppercase tracking-[0.2em] text-[#737373]">Date string → Unix</span>
            <input value={iso} onChange={(e) => setIso(e.target.value)} placeholder="2030-01-01T00:00:00Z" className="mt-1 w-full border border-[#262626] bg-[#0c0c0c] px-3 py-2 text-white outline-none placeholder:text-[#404040] focus:border-[#737373]" />
          </label>
          <div className="text-[#a3a3a3]">
            seconds {isoParsed ? Math.floor(isoParsed.getTime() / 1000) : "—"} · ms {isoParsed ? isoParsed.getTime() : "—"}
          </div>
        </div>
      </Pane>
    </div>
  );
}

export default function Mono() {
  const [tool, setTool] = useState<ToolId>("json");
  const [clock, setClock] = useState("");

  useEffect(() => {
    const tick = () => setClock(new Date().toISOString().slice(11, 19) + "Z");
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div
      className="mn flex min-h-full flex-col text-[#d4d4d4]"
      style={{ fontFamily: "'JetBrains Mono', monospace", background: "#0c0c0c", backgroundImage: "radial-gradient(#2a2a2a 1px, transparent 1px)", backgroundSize: "22px 22px" }}
    >
      <style>{`
        .mn ::selection { background:#d4d4d4; color:#000; }
        .mn textarea::-webkit-scrollbar, .mn div::-webkit-scrollbar { width:8px; height:8px; }
        .mn textarea::-webkit-scrollbar-thumb, .mn div::-webkit-scrollbar-thumb { background:#2a2a2a; }
      `}</style>

      <header className="flex h-11 shrink-0 items-center justify-between border-b border-[#262626] bg-[#0c0c0c]/95 px-4 text-[11px] uppercase tracking-[0.2em] text-[#737373]">
        <span className="flex items-center gap-3 text-[#d4d4d4]">
          <span className="grid h-5 w-5 place-items-center border border-[#525252] text-[10px]">▣</span>
          mono/kit
          <span className="hidden text-[#525252] sm:inline">v1.0.0</span>
        </span>
        <span className="flex items-center gap-4">
          <span className="hidden items-center gap-1.5 sm:flex">
            <Clock size={12} /> {clock}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 bg-[#d4d4d4]" /> local · no network
          </span>
        </span>
      </header>

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <aside className="flex shrink-0 gap-px overflow-x-auto border-b border-[#262626] bg-[#0c0c0c]/95 md:w-52 md:flex-col md:border-b-0 md:border-r">
          <div className="hidden px-4 pb-2 pt-5 text-[10px] uppercase tracking-[0.3em] text-[#525252] md:block">Utilities</div>
          {TOOLS.map((t) => (
            <button key={t.id} onClick={() => setTool(t.id)} className={`relative flex shrink-0 items-center gap-3 px-4 py-3 text-left text-[13px] transition ${tool === t.id ? "bg-[#161616] text-white" : "text-[#737373] hover:bg-[#121212] hover:text-[#d4d4d4]"}`}>
              {tool === t.id && <motion.span layoutId="mn-ind" className="absolute inset-y-0 left-0 w-[2px] bg-white" />}
              <span className="text-[10px] text-[#525252]">{t.key}</span>
              {t.icon}
              {t.label}
            </button>
          ))}
          <div className="mt-auto hidden p-4 text-[10px] leading-relaxed text-[#525252] md:block">
            All processing happens in your browser. Nothing is uploaded.
          </div>
        </aside>

        <main className="min-w-0 flex-1 p-4 md:p-6">
          <div className="mb-4 flex items-baseline justify-between">
            <h1 className="text-xl text-white md:text-2xl">
              {TOOLS.find((t) => t.id === tool)?.label}
              <span className="ml-3 text-xs text-[#525252]">/ {tool}</span>
            </h1>
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={tool} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="min-h-[560px]">
              {tool === "json" && <JsonTool />}
              {tool === "base64" && <Base64Tool />}
              {tool === "regex" && <RegexTool />}
              {tool === "hash" && <HashTool />}
              {tool === "misc" && <MiscTool />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
