"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent, type ReactNode } from "react";

type AppId = "readme" | "notepad" | "paint" | "mines";

type Win = { id: AppId; x: number; y: number; w: number; h: number; z: number; min: boolean; max: boolean };

const APPS: Record<AppId, { title: string; icon: string; w: number; h: number }> = {
  readme: { title: "README.TXT", icon: "📄", w: 420, h: 330 },
  notepad: { title: "Notepad - untitled.txt", icon: "📝", w: 440, h: 340 },
  paint: { title: "Paint - untitled.bmp", icon: "🎨", w: 470, h: 410 },
  mines: { title: "Minesweeper", icon: "💣", w: 250, h: 340 },
};

const bevelOut: CSSProperties = { background: "#c0c0c0", border: "2px solid", borderColor: "#fff #404040 #404040 #fff", boxShadow: "inset -1px -1px #808080, inset 1px 1px #dfdfdf" };
const bevelIn: CSSProperties = { background: "#fff", border: "2px solid", borderColor: "#808080 #fff #fff #808080", boxShadow: "inset 1px 1px #404040" };

function Btn({ children, onClick, active, style, className = "", title }: { children: ReactNode; onClick?: () => void; active?: boolean; style?: CSSProperties; className?: string; title?: string }) {
  return (
    <button
      title={title}
      onClick={onClick}
      className={`px-2 leading-none ${className}`}
      style={{
        ...bevelOut,
        ...(active ? { borderColor: "#404040 #fff #fff #404040", boxShadow: "inset 1px 1px #808080", background: "repeating-conic-gradient(#c0c0c0 0 25%, #fff 0 50%) 0 0/2px 2px" } : {}),
        ...style,
      }}
    >
      {children}
    </button>
  );
}

/* ───────── Notepad ───────── */
function Notepad() {
  const [text, setText] = useState("");
  const [saved, setSaved] = useState(true);

  useEffect(() => {
    setText(localStorage.getItem("retro-note") ?? "Dear future,\n\nthe year is 1996.\nThe modem sounds like a dying robot\nand I have never been happier.\n");
  }, []);

  const save = () => {
    localStorage.setItem("retro-note", text);
    setSaved(true);
  };
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="flex h-full flex-col text-[18px]">
      <div className="mb-1 flex gap-1 px-1">
        <Btn onClick={() => { setText(""); setSaved(false); }}>New</Btn>
        <Btn onClick={save}>Save</Btn>
        <Btn onClick={() => setText((t) => t.toUpperCase())}>CAPS</Btn>
        <Btn onClick={() => setText((t) => t.toLowerCase())}>lower</Btn>
      </div>
      <textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setSaved(false);
        }}
        spellCheck={false}
        className="min-h-0 flex-1 resize-none p-2 text-[20px] leading-tight outline-none"
        style={{ ...bevelIn, fontFamily: "'VT323', monospace" }}
      />
      <div className="mt-1 flex justify-between px-1 text-base">
        <span>{saved ? "Saved" : "Modified*"}</span>
        <span>
          {words} words · {text.length} chars
        </span>
      </div>
    </div>
  );
}

/* ───────── Paint ───────── */
const PALETTE = ["#000000", "#808080", "#800000", "#808000", "#008000", "#008080", "#000080", "#800080", "#ffffff", "#c0c0c0", "#ff0000", "#ffff00", "#00ff00", "#00ffff", "#0000ff", "#ff00ff", "#ff71ce", "#01cdfe", "#05ffa1", "#b967ff"];

function Paint() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [color, setColor] = useState("#000000");
  const [size, setSize] = useState(4);
  const [tool, setTool] = useState<"brush" | "spray" | "eraser">("brush");

  useEffect(() => {
    const c = canvasRef.current;
    const g = c?.getContext("2d");
    if (!c || !g) return;
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
  }, []);

  const pos = (e: RPointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current!;
    const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height };
  };

  const stroke = (e: RPointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current!;
    const g = c.getContext("2d")!;
    const p = pos(e);
    if (tool === "spray") {
      g.fillStyle = color;
      for (let i = 0; i < 18; i++) {
        const a = Math.random() * Math.PI * 2;
        const r = Math.random() * size * 3;
        g.fillRect(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, 1.5, 1.5);
      }
    } else {
      g.strokeStyle = tool === "eraser" ? "#fff" : color;
      g.lineWidth = tool === "eraser" ? size * 3 : size;
      g.lineCap = "round";
      g.lineJoin = "round";
      g.beginPath();
      const l = last.current ?? p;
      g.moveTo(l.x, l.y);
      g.lineTo(p.x + 0.01, p.y);
      g.stroke();
    }
    last.current = p;
  };

  const clear = () => {
    const c = canvasRef.current!;
    const g = c.getContext("2d")!;
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
  };

  const download = () => {
    const a = document.createElement("a");
    a.href = canvasRef.current!.toDataURL("image/png");
    a.download = "retro-paint.png";
    a.click();
  };

  return (
    <div className="flex h-full gap-1 text-[18px]">
      <div className="flex w-[58px] shrink-0 flex-col gap-1">
        {(
          [
            ["brush", "🖌️"],
            ["spray", "💨"],
            ["eraser", "🧽"],
          ] as const
        ).map(([t, i]) => (
          <Btn key={t} active={tool === t} onClick={() => setTool(t)} title={t} className="py-1 text-xl">
            {i}
          </Btn>
        ))}
        <div className="mt-1 flex flex-col gap-1 p-1" style={bevelIn}>
          {[2, 4, 8, 14].map((s) => (
            <button key={s} onClick={() => setSize(s)} className="grid h-5 place-items-center" style={{ background: size === s ? "#000080" : "transparent" }}>
              <span style={{ height: Math.min(s, 12), width: "80%", background: size === s ? "#fff" : "#000" }} />
            </button>
          ))}
        </div>
        <Btn onClick={clear} className="py-1">Clear</Btn>
        <Btn onClick={download} className="py-1">Save</Btn>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="min-h-0 flex-1 overflow-auto" style={bevelIn}>
          <canvas
            ref={canvasRef}
            width={420}
            height={290}
            className="block w-full touch-none"
            style={{ cursor: "crosshair", imageRendering: "pixelated" }}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drawing.current = true;
              last.current = null;
              stroke(e);
            }}
            onPointerMove={(e) => drawing.current && stroke(e)}
            onPointerUp={() => {
              drawing.current = false;
              last.current = null;
            }}
          />
        </div>
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 shrink-0" style={{ ...bevelIn, background: color }} />
          <div className="grid grid-cols-10 gap-[2px]">
            {PALETTE.map((c) => (
              <button key={c} aria-label={c} onClick={() => { setColor(c); if (tool === "eraser") setTool("brush"); }} className="h-4 w-4" style={{ background: c, border: "1px solid #404040", outline: color === c ? "1px dashed #000" : "none", outlineOffset: 1 }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────── Minesweeper ───────── */
type Cell = { mine: boolean; open: boolean; flag: boolean; n: number };
const SZ = 9;
const MINES = 10;
const NUM_COLORS = ["", "#0000ff", "#008000", "#ff0000", "#000080", "#800000", "#008080", "#000", "#808080"];

const neighbors = (i: number) => {
  const r = Math.floor(i / SZ);
  const c = i % SZ;
  const out: number[] = [];
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < SZ && nc >= 0 && nc < SZ) out.push(nr * SZ + nc);
    }
  return out;
};

function Minesweeper() {
  const [board, setBoard] = useState<Cell[] | null>(null);
  const [status, setStatus] = useState<"idle" | "play" | "won" | "lost">("idle");
  const [time, setTime] = useState(0);
  const [flagMode, setFlagMode] = useState(false);

  useEffect(() => {
    if (status !== "play") return;
    const t = setInterval(() => setTime((s) => Math.min(999, s + 1)), 1000);
    return () => clearInterval(t);
  }, [status]);

  const reset = () => {
    setBoard(null);
    setStatus("idle");
    setTime(0);
  };

  const generate = (safe: number): Cell[] => {
    const cells: Cell[] = Array.from({ length: SZ * SZ }, () => ({ mine: false, open: false, flag: false, n: 0 }));
    const banned = new Set([safe, ...neighbors(safe)]);
    let placed = 0;
    while (placed < MINES) {
      const i = Math.floor(Math.random() * SZ * SZ);
      if (!cells[i].mine && !banned.has(i)) {
        cells[i].mine = true;
        placed++;
      }
    }
    cells.forEach((c, i) => (c.n = neighbors(i).filter((j) => cells[j].mine).length));
    return cells;
  };

  const reveal = (i: number) => {
    if (status === "won" || status === "lost") return;
    let b = board ? board.map((c) => ({ ...c })) : generate(i);
    if (!board) setStatus("play");
    if (b[i].flag || b[i].open) return;
    if (b[i].mine) {
      b = b.map((c) => (c.mine ? { ...c, open: true } : c));
      b[i] = { ...b[i], n: -1 };
      setBoard(b);
      setStatus("lost");
      return;
    }
    const stack = [i];
    while (stack.length) {
      const k = stack.pop()!;
      if (b[k].open || b[k].flag) continue;
      b[k].open = true;
      if (b[k].n === 0) neighbors(k).forEach((j) => !b[j].open && stack.push(j));
    }
    setBoard(b);
    if (b.every((c) => c.mine || c.open)) setStatus("won");
  };

  const flag = (i: number) => {
    if (!board || status !== "play") return;
    const b = board.map((c) => ({ ...c }));
    if (!b[i].open) b[i].flag = !b[i].flag;
    setBoard(b);
  };

  const flags = board ? board.filter((c) => c.flag).length : 0;
  const lcd = (n: number) => String(Math.max(0, n)).padStart(3, "0");

  return (
    <div className="flex h-full flex-col items-center gap-2 text-[18px]">
      <div className="flex w-full items-center justify-between p-1" style={bevelIn}>
        <span className="bg-black px-1 text-2xl leading-none text-[#ff0000]" style={{ fontFamily: "'VT323'" }}>{lcd(MINES - flags)}</span>
        <Btn onClick={reset} className="!px-1 py-0.5 text-2xl" title="New game">
          {status === "lost" ? "😵" : status === "won" ? "😎" : "🙂"}
        </Btn>
        <span className="bg-black px-1 text-2xl leading-none text-[#ff0000]" style={{ fontFamily: "'VT323'" }}>{lcd(time)}</span>
      </div>
      <div className="grid select-none" style={{ gridTemplateColumns: `repeat(${SZ}, 24px)`, ...bevelIn, background: "#808080", padding: 2, gap: 0 }}>
        {Array.from({ length: SZ * SZ }).map((_, i) => {
          const c = board?.[i];
          const open = c?.open;
          return (
            <button
              key={i}
              onClick={() => (flagMode ? flag(i) : reveal(i))}
              onContextMenu={(e) => {
                e.preventDefault();
                flag(i);
              }}
              className="grid h-6 w-6 place-items-center text-xl font-bold leading-none"
              style={
                open
                  ? { background: c?.n === -1 ? "#ff0000" : "#c0c0c0", border: "1px solid #808080", color: NUM_COLORS[Math.max(0, c?.n ?? 0)] }
                  : { ...bevelOut, borderWidth: 3 }
              }
            >
              {open ? (c?.mine ? "💣" : c && c.n > 0 ? c.n : "") : c?.flag ? "🚩" : ""}
            </button>
          );
        })}
      </div>
      <div className="flex w-full items-center justify-between text-base">
        <label className="flex cursor-pointer items-center gap-1">
          <input type="checkbox" checked={flagMode} onChange={(e) => setFlagMode(e.target.checked)} /> Flag mode
        </label>
        <span>{status === "won" ? "YOU WIN!" : status === "lost" ? "BOOM." : "Right-click = flag"}</span>
      </div>
    </div>
  );
}

/* ───────── Readme ───────── */
function Readme() {
  return (
    <div className="h-full overflow-auto p-3 text-[20px] leading-tight" style={bevelIn}>
      <p style={{ fontFamily: "'Press Start 2P'", fontSize: 11, lineHeight: 1.8, color: "#800080" }}>★ WELCOME TO VAPOR/OS ★</p>
      <p className="mt-3">This desktop is fully alive:</p>
      <ul className="mt-1 list-disc pl-6">
        <li>Drag windows by their title bars</li>
        <li>Minimize, maximize &amp; close with the buttons</li>
        <li>Double-click icons (or tap) to launch</li>
        <li>Paint something. Save it as PNG</li>
        <li>Clear the minefield without exploding</li>
        <li>Write in Notepad — it remembers</li>
      </ul>
      <p className="mt-3">Try the Start menu → Shut Down. 🌴</p>
      <p className="mt-3 text-[#008080]">A E S T H E T I C   L I V E S   H E R E</p>
    </div>
  );
}

/* ───────── OS ───────── */
export default function RetroOS() {
  const deskRef = useRef<HTMLDivElement>(null);
  const zRef = useRef(10);
  const [wins, setWins] = useState<Win[]>([]);
  const [active, setActive] = useState<AppId | null>(null);
  const [startOpen, setStartOpen] = useState(false);
  const [selected, setSelected] = useState<AppId | null>(null);
  const [clock, setClock] = useState("");
  const [off, setOff] = useState(false);
  const drag = useRef<{ id: AppId; dx: number; dy: number } | null>(null);

  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }));
    tick();
    const t = setInterval(tick, 15000);
    return () => clearInterval(t);
  }, []);

  const open = useCallback((id: AppId) => {
    setStartOpen(false);
    setActive(id);
    setWins((prev) => {
      const z = ++zRef.current;
      const existing = prev.find((w) => w.id === id);
      if (existing) return prev.map((w) => (w.id === id ? { ...w, min: false, z } : w));
      const rect = deskRef.current?.getBoundingClientRect();
      const dw = rect?.width ?? 800;
      const dh = rect?.height ?? 500;
      const small = dw < 640;
      const n = prev.length;
      const spec = APPS[id];
      const w = Math.min(spec.w, dw - 8);
      const h = Math.min(spec.h, dh - 8);
      return [
        ...prev,
        { id, w, h, x: small ? 4 : Math.min(Math.max(8, 130 + n * 32), Math.max(8, dw - w - 8)), y: small ? 4 : Math.min(30 + n * 28, Math.max(8, dh - h - 8)), z, min: false, max: false },
      ];
    });
  }, []);

  useEffect(() => {
    open("readme");
    const t = setTimeout(() => open("notepad"), 350);
    return () => clearTimeout(t);
  }, [open]);

  const focus = (id: AppId) => {
    setActive(id);
    setWins((p) => p.map((w) => (w.id === id ? { ...w, z: ++zRef.current } : w)));
  };
  const patch = (id: AppId, d: Partial<Win>) => setWins((p) => p.map((w) => (w.id === id ? { ...w, ...d } : w)));
  const close = (id: AppId) => setWins((p) => p.filter((w) => w.id !== id));

  const startDrag = (e: RPointerEvent<HTMLDivElement>, w: Win) => {
    if (w.max) return;
    focus(w.id);
    const rect = deskRef.current!.getBoundingClientRect();
    drag.current = { id: w.id, dx: e.clientX - rect.left - w.x, dy: e.clientY - rect.top - w.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const moveDrag = (e: RPointerEvent<HTMLDivElement>, w: Win) => {
    if (!drag.current || drag.current.id !== w.id) return;
    const rect = deskRef.current!.getBoundingClientRect();
    const x = Math.min(rect.width - 70, Math.max(70 - w.w, e.clientX - rect.left - drag.current.dx));
    const y = Math.min(rect.height - 30, Math.max(0, e.clientY - rect.top - drag.current.dy));
    patch(w.id, { x, y });
  };

  const render = (id: AppId) => {
    switch (id) {
      case "readme": return <Readme />;
      case "notepad": return <Notepad />;
      case "paint": return <Paint />;
      case "mines": return <Minesweeper />;
    }
  };

  const topZ = Math.max(0, ...wins.filter((w) => !w.min).map((w) => w.z));

  return (
    <div className="rtr relative flex h-full min-h-[480px] flex-col overflow-hidden" style={{ fontFamily: "'VT323', monospace", fontSize: 18, color: "#000" }}>
      <style>{`
        .rtr button { font-family: inherit; cursor: default; }
        .rtr .grid-floor { background-image: linear-gradient(#ff71ce99 2px, transparent 2px), linear-gradient(90deg, #ff71ce99 2px, transparent 2px); background-size: 48px 48px; transform: perspective(300px) rotateX(62deg); transform-origin: top; }
        .rtr .sun { background: linear-gradient(#fffb96, #ff71ce 70%); mask: repeating-linear-gradient(#000 0 14px, transparent 14px 18px); }
        .rtr .crt-off { animation: rtr-off .6s ease-in forwards; }
        @keyframes rtr-off { 0% { transform: scale(1,1); filter: brightness(1);} 60% { transform: scale(1,.01); filter: brightness(3);} 100% { transform: scale(0,0); } }
        .rtr .icon:hover span.lbl { background: #000080; color: #fff; }
      `}</style>

      {/* desktop */}
      <div ref={deskRef} className="relative min-h-0 flex-1 overflow-hidden" style={{ background: "linear-gradient(180deg,#2b0a57 0%,#7b2ff7 35%,#ff71ce 62%,#01cdfe 100%)" }} onPointerDown={() => { setStartOpen(false); setSelected(null); }}>
        <div className="pointer-events-none absolute left-1/2 top-[18%] h-48 w-48 -translate-x-1/2 rounded-full sun opacity-90 md:h-72 md:w-72" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 overflow-hidden" style={{ background: "linear-gradient(#2b0a57, #12002e)" }}>
          <div className="grid-floor absolute -inset-x-1/2 inset-y-0" />
        </div>

        {/* icons */}
        <div className="absolute left-2 top-2 z-[1] flex flex-col gap-3">
          {(Object.keys(APPS) as AppId[]).map((id) => (
            <button
              key={id}
              className="icon flex w-20 flex-col items-center gap-1 text-white"
              onPointerDown={(e) => { e.stopPropagation(); setSelected(id); }}
              onDoubleClick={() => open(id)}
              onClick={(e) => {
                if (e.detail === 0 || window.matchMedia("(pointer: coarse)").matches) open(id);
              }}
            >
              <span className="text-4xl drop-shadow-[2px_2px_0_#000]">{APPS[id].icon}</span>
              <span className="lbl px-1 text-lg leading-none" style={{ textShadow: "1px 1px #000", background: selected === id ? "#000080" : "transparent" }}>
                {APPS[id].title.split(" ")[0].replace("Notepad", "Notepad").replace(".TXT", ".txt")}
              </span>
            </button>
          ))}
        </div>

        {/* windows */}
        {wins.map((w) => {
          const spec = APPS[w.id];
          const isActive = active === w.id && w.z === topZ;
          return (
            <div
              key={w.id}
              onPointerDown={() => focus(w.id)}
              className="absolute flex flex-col p-[3px]"
              style={{
                ...bevelOut,
                left: w.max ? 0 : w.x,
                top: w.max ? 0 : w.y,
                width: w.max ? "100%" : w.w,
                height: w.max ? "100%" : w.h,
                zIndex: w.z,
                display: w.min ? "none" : "flex",
                boxShadow: "inset -1px -1px #808080, inset 1px 1px #dfdfdf, 4px 4px 0 rgba(0,0,0,.35)",
              }}
            >
              <div
                onPointerDown={(e) => startDrag(e, w)}
                onPointerMove={(e) => moveDrag(e, w)}
                onPointerUp={() => (drag.current = null)}
                onDoubleClick={() => patch(w.id, { max: !w.max })}
                className="mb-[3px] flex touch-none items-center justify-between px-1 py-[2px] text-white"
                style={{ background: isActive ? "linear-gradient(90deg,#000080,#b967ff 70%,#ff71ce)" : "linear-gradient(90deg,#808080,#b0b0b0)" }}
              >
                <span className="flex min-w-0 items-center gap-1 truncate text-lg leading-none" style={{ fontFamily: "'VT323'" }}>
                  <span>{spec.icon}</span>
                  <b className="truncate font-normal">{spec.title}</b>
                </span>
                <span className="flex gap-[2px]" onPointerDown={(e) => e.stopPropagation()}>
                  <Btn onClick={() => patch(w.id, { min: true })} className="h-5 w-5 !px-0 text-black" title="Minimize">_</Btn>
                  <Btn onClick={() => patch(w.id, { max: !w.max })} className="h-5 w-5 !px-0 text-black" title="Maximize">□</Btn>
                  <Btn onClick={() => close(w.id)} className="h-5 w-5 !px-0 text-black" title="Close">✕</Btn>
                </span>
              </div>
              <div className="min-h-0 flex-1 overflow-hidden p-1">{render(w.id)}</div>
            </div>
          );
        })}

        {/* start menu */}
        {startOpen && (
          <div className="absolute bottom-0 left-0 z-[999] flex w-56" style={bevelOut} onPointerDown={(e) => e.stopPropagation()}>
            <div className="flex w-8 items-end justify-center bg-gradient-to-t from-[#000080] to-[#b967ff] pb-2">
              <span className="text-xl text-white" style={{ writingMode: "vertical-rl", transform: "rotate(180deg)", fontFamily: "'Press Start 2P'", fontSize: 10 }}>VAPOR/OS</span>
            </div>
            <ul className="flex-1 py-1 text-xl">
              {(Object.keys(APPS) as AppId[]).map((id) => (
                <li key={id}>
                  <button onClick={() => open(id)} className="flex w-full items-center gap-3 px-3 py-1.5 text-left hover:bg-[#000080] hover:text-white">
                    <span className="text-2xl">{APPS[id].icon}</span>
                    {APPS[id].title.split(" ")[0]}
                  </button>
                </li>
              ))}
              <li className="my-1 border-t-2 border-[#808080] border-b-2 border-b-white" />
              <li>
                <button onClick={() => { setStartOpen(false); setOff(true); }} className="flex w-full items-center gap-3 px-3 py-1.5 text-left hover:bg-[#000080] hover:text-white">
                  <span className="text-2xl">⏻</span> Shut Down…
                </button>
              </li>
            </ul>
          </div>
        )}
      </div>

      {/* taskbar */}
      <div className="relative z-[1000] flex h-10 shrink-0 items-center gap-1 px-1" style={{ ...bevelOut, borderWidth: "2px 0 0 0", borderColor: "#fff" }}>
        <Btn onClick={() => setStartOpen((s) => !s)} active={startOpen} className="flex h-8 items-center gap-2 px-2 text-xl font-bold">
          <span className="text-xl">🌴</span> Start
        </Btn>
        <div className="mx-1 h-7 w-[2px] bg-[#808080] shadow-[1px_0_#fff]" />
        <div className="hub-scroll flex min-w-0 flex-1 gap-1 overflow-x-auto">
          {wins.map((w) => (
            <Btn
              key={w.id}
              active={active === w.id && !w.min}
              onClick={() => (w.min || active !== w.id ? (patch(w.id, { min: false }), focus(w.id)) : patch(w.id, { min: true }))}
              className="flex h-8 w-32 shrink-0 items-center gap-1 truncate px-2 text-lg"
            >
              <span>{APPS[w.id].icon}</span>
              <span className="truncate">{APPS[w.id].title.split(" ")[0]}</span>
            </Btn>
          ))}
        </div>
        <div className="flex h-8 items-center gap-2 px-3 text-lg" style={bevelIn}>
          <span>🔊</span>
          {clock}
        </div>
      </div>

      {/* shutdown */}
      {off && (
        <div className="absolute inset-0 z-[2000] grid cursor-pointer place-items-center bg-black text-center" onClick={() => setOff(false)}>
          <div className="crt-off absolute inset-0 bg-white" />
          <div className="relative px-6 text-2xl text-[#ff9900]">
            It&apos;s now safe to turn off
            <br />
            your computer.
            <div className="mt-6 animate-pulse text-lg text-white/60">(click anywhere to reboot)</div>
          </div>
        </div>
      )}
    </div>
  );
}
