import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";

const STEPS = [
  { ids: ["field-source", "field-family", "field-model"], mobile: ["field-source", "field-family"], title: "Describe the phone", body: "Pick where Parity learns from, the phone family and the exact model. Every tap retrains the formula." },
  { ids: ["field-battery"], title: "Battery health", body: "Under 80% is the biggest price killer sellers report — Parity discounts it step by step." },
  { ids: ["lab-method-cards"], mobile: ["method-card-ne"], title: "Two independent proofs", body: "One method solves the formula exactly in one step, the other learns it gradually. Same data, two routes." },
  { ids: ["parity-delta-badge"], title: "The verdict", body: "If both land on the same price, the maths is verified. If not, Parity says so instead of guessing." },
  { ids: ["fair-range-card"], title: "Your negotiation range", body: "List at the top, never accept below walk-away. The bar shows where everything sits." },
  { ids: ["field-offer"], title: "Test an offer", body: "Type what someone offered you — Parity calls it lowball, fair or markup." },
  { ids: ["lab-share-row"], title: "Share the proof", body: "Copy the numbers or download a price card to send with your listing." },
  { ids: ["lab-charts"], title: "Charts that explain themselves", body: "Watch the caption under each chart — it walks you through what you're seeing." },
];

const NAV = 72;
const GAP = 16;
const PAD = 10;
const EDGE = 16;

const unionRect = (ids) => {
  const rects = ids.map((id) => document.querySelector(`[data-testid="${id}"]`)?.getBoundingClientRect()).filter((r) => r && r.width);
  if (!rects.length) return null;
  const x = Math.min(...rects.map((r) => r.left));
  const y = Math.min(...rects.map((r) => r.top));
  return { x, y, w: Math.max(...rects.map((r) => r.right)) - x, h: Math.max(...rects.map((r) => r.bottom)) - y };
};

const place = (r, cw, ch) => {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const box = { x: r.x - PAD, y: r.y - PAD, w: r.w + PAD * 2, h: r.h + PAD * 2 };
  const clampY = (y) => Math.min(Math.max(y, NAV + EDGE), H - ch - EDGE);
  const clampX = (x) => Math.min(Math.max(x, EDGE), W - cw - EDGE);
  if (W >= 1024 && W - (box.x + box.w) >= cw + GAP + EDGE) return { left: box.x + box.w + GAP, top: clampY(box.y) };
  if (W >= 1024 && box.x >= cw + GAP + EDGE) return { left: box.x - GAP - cw, top: clampY(box.y) };
  if (H - (box.y + box.h) >= ch + GAP + EDGE) return { left: clampX(box.x), top: box.y + box.h + GAP };
  if (box.y - NAV >= ch + GAP + EDGE) return { left: clampX(box.x), top: box.y - GAP - ch };
  return { left: clampX(box.x), top: H - ch - EDGE };
};

const scrollFor = (ids, ch, cb) => {
  let fired = false;
  const done = () => { if (!fired) { fired = true; cb(); } };
  const r = unionRect(ids);
  if (!r) { done(); return 0; }
  const W = window.innerWidth;
  const H = window.innerHeight;
  const sideFits = W >= 1024 && (W - (r.x + r.w + PAD) >= 400 + GAP + EDGE || r.x - PAD >= 400 + GAP + EDGE);
  const avail = H - NAV;
  const targetTop = sideFits ? NAV + Math.max((avail - r.h) / 2, EDGE) : NAV + Math.max((avail - (r.h + PAD * 2 + GAP + ch)) / 2, EDGE) + PAD;
  const y = Math.max(window.scrollY + r.y - targetTop, 0);
  if (Math.abs(y - window.scrollY) < 4) { done(); return 0; }
  const delta = y - window.scrollY;
  if (window.__lenis) { window.__lenis.scrollTo(y, { duration: 0.9, force: true, easing: (t) => 1 - Math.pow(1 - t, 3), onComplete: () => setTimeout(done, 380) }); setTimeout(done, 1350); }
  else { window.scrollTo({ top: y, behavior: "smooth" }); setTimeout(done, 700); }
  return delta;
};

export const Tour = ({ onClose }) => {
  const [i, setI] = useState(0);
  const [geo, setGeo] = useState(null);
  const [ready, setReady] = useState(false);
  const cardRef = useRef(null);
  const step = STEPS[i];
  const ids = window.innerWidth < 640 && step.mobile ? step.mobile : step.ids;
  const last = i === STEPS.length - 1;

  useEffect(() => {
    window.__lenis?.stop();
    return () => window.__lenis?.start();
  }, []);

  useLayoutEffect(() => {
    setReady(false);
    const ch = cardRef.current?.offsetHeight || 230;
    let raf;
    let alive = true;
    const measure = () => {
      const r = unionRect(ids);
      const el = cardRef.current;
      if (r && el) setGeo({ r, pos: place(r, el.offsetWidth, el.offsetHeight) });
    };
    const tick = () => { measure(); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    scrollFor(ids, ch, () => { if (alive) setReady(true); });
    return () => { alive = false; cancelAnimationFrame(raf); };
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const k = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setI((x) => Math.min(x + 1, STEPS.length - 1));
      if (e.key === "ArrowLeft") setI((x) => Math.max(x - 1, 0));
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);

  return (
    <div data-testid="tour-overlay" className="fixed inset-0 z-[70]">
      <div className={`absolute inset-0 bg-[rgba(5,6,8,0.8)] transition-opacity duration-300 ${geo ? "opacity-0" : "opacity-100"}`} onClick={() => ready && onClose()} />
      {geo && (
        <div
          data-testid="tour-spotlight"
          className="pointer-events-none absolute rounded-2xl border-2 border-[var(--amber)]"
          style={{ left: geo.r.x - PAD, top: geo.r.y - PAD, width: geo.r.w + PAD * 2, height: geo.r.h + PAD * 2, opacity: 1, transition: "left 380ms cubic-bezier(0.22,1,0.36,1), top 380ms cubic-bezier(0.22,1,0.36,1), width 380ms cubic-bezier(0.22,1,0.36,1), height 380ms cubic-bezier(0.22,1,0.36,1)", boxShadow: "0 0 0 9999px rgba(5,6,8,0.8)" }}
        />
      )}
      <motion.div
        ref={cardRef}
        data-testid="tour-card"
        initial={false}
        animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : 10, scale: ready ? 1 : 0.98 }}
        transition={{ duration: ready ? 0.4 : 0.15, ease: [0.22, 1, 0.36, 1] }}
        className="absolute w-[calc(100vw-32px)] max-w-[380px] rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-2xl sm:p-6"
        style={geo ? { left: geo.pos.left, top: geo.pos.top, pointerEvents: ready ? "auto" : "none" } : { left: EDGE, bottom: EDGE, opacity: 0 }}
      >
        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-widest">
          <span className="text-[var(--amber)]">Step {i + 1} / {STEPS.length}</span>
          <button data-testid="tour-close" onClick={onClose} aria-label="Close tour" className="text-[var(--ink-2)] hover:text-white"><X size={16} /></button>
        </div>
        <h4 className="mt-3 font-display text-2xl font-semibold">{step.title}</h4>
        <p className="mt-2 text-sm text-[var(--ink-2)]">{step.body}</p>
        <div className="mt-5 flex items-center justify-between">
          <div className="flex gap-1">{STEPS.map((_, k) => <span key={k} className={`h-1 rounded-full transition-all duration-500 ${k === i ? "w-6 bg-[var(--amber)]" : "w-2 bg-[var(--line)]"}`} />)}</div>
          <div className="flex gap-2">
            {i > 0 && <button data-testid="tour-back" onClick={() => setI(i - 1)} className="rounded-full border border-[var(--line)] px-4 py-2 text-sm">Back</button>}
            <button data-testid="tour-next" onClick={() => (last ? onClose() : setI(i + 1))} className="rounded-full bg-[var(--amber)] px-4 py-2 text-sm font-semibold text-black">{last ? "Done" : "Next"}</button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
