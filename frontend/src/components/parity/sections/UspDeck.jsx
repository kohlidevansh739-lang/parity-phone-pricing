import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowLeft, ArrowRight, Hand } from "lucide-react";
import { Reveal, Eyebrow, SectionTitle } from "../Common";
import { TwoProofsViz, GaugeViz, RangeViz, FormulaViz, ClockViz, BatteryViz, SheetViz } from "../viz/Illustrations";

const CARDS = [
  { tag: "core", title: "A price proven twice", body: "The exact formula and the step-by-step learner both search the same error bowl. When they land in the same spot, the maths is verified — not guessed.", Viz: TwoProofsViz, accent: "#F59E0B" },
  { tag: "buyers & sellers", title: "Lowball detector", body: "Type any offer you received. Parity scores it against the fair band — lowball, fair or markup — in money and z-score.", Viz: GaugeViz, accent: "#F43F5E" },
  { tag: "negotiation", title: "A range, not a number", body: "Real sales scatter. Parity turns that spread into a fair band with a list-at price (≈12% headroom) and a walk-away floor.", Viz: RangeViz, accent: "#38BDF8" },
  { tag: "transparent", title: "Three readable numbers", body: "Base value, money lost per month, money gained per storage doubling. No hidden deductions, ever.", Viz: FormulaViz, accent: "#34D399" },
  { tag: "timing", title: "Sell-or-hold clock", body: "See exactly how much value drains if you wait six more months before listing.", Viz: ClockViz, accent: "#F43F5E" },
  { tag: "condition", title: "Battery-aware", body: "Sellers on Reddit call sub-80% battery the biggest price killer. Parity applies it, step by step, so you're not surprised at the meetup.", Viz: BatteryViz, accent: "#34D399" },
  { tag: "shops & flippers", title: "Bring your own sales", body: "Paste a Google Sheet or CSV link — or use the public 3.4k-device dataset — and get a formula tuned to your market and currency.", Viz: SheetViz, accent: "#F59E0B" },
];
const N = CARDS.length;

const DeckCard = ({ card, depth, onNext, onPrev, i, live }) => {
  const top = depth === 0;
  const gone = depth === N - 1;
  const { Viz } = card;
  return (
    <motion.div
      data-testid={`usp-card-${i}`}
      className="absolute inset-0 flex cursor-grab flex-col overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--surface)] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)] active:cursor-grabbing"
      style={{ zIndex: N - depth }}
      animate={gone ? { y: -80, scale: 1.04, opacity: 0, rotate: 0 } : { y: depth * 22, scale: 1 - depth * 0.05, opacity: depth > 2 ? 0 : 1, rotate: depth === 0 ? 0 : depth % 2 ? 2.5 : -2.5 }}
      transition={{ type: "spring", stiffness: 220, damping: 26 }}
      drag={top ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.6}
      onDragEnd={(_, info) => { if (info.offset.x < -90) onNext(); else if (info.offset.x > 90) onPrev(); }}
      onClick={() => top && onNext()}
    >
      <div className="relative h-[58%] border-b border-[var(--line)] grid-bg">
        <div className="absolute inset-0" style={{ background: `radial-gradient(circle at 50% 60%, ${card.accent}22, transparent 65%)` }} />
        <div className="relative h-full p-4">{live && (top || depth === 1) ? <Viz /> : null}</div>
      </div>
      <div className="flex flex-1 flex-col p-6 md:p-8">
        <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-widest">
          <span style={{ color: card.accent }}>{String(i + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}</span>
          <span className="text-[var(--ink-2)]">{card.tag}</span>
        </div>
        <h3 className="mt-4 font-display text-2xl font-bold md:text-3xl">{card.title}</h3>
        <p className="mt-3 text-sm text-[var(--ink-2)] md:text-base">{card.body}</p>
      </div>
    </motion.div>
  );
};

export const UspDeck = () => {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const ref = useRef(null);
  const live = useInView(ref, { amount: 0.15 });
  const next = () => setActive((a) => (a + 1) % N);
  const prev = () => setActive((a) => (a - 1 + N) % N);
  const user = (fn) => () => { setAuto(false); fn(); };
  useEffect(() => {
    if (!auto || !live) return undefined;
    const t = setInterval(() => setActive((a) => (a + 1) % N), 6000);
    return () => clearInterval(t);
  }, [auto, live]);
  return (
    <section ref={ref} id="usps" data-testid="usps-section" className="mx-auto max-w-[1400px] px-5 py-28 md:px-10 md:py-40">
      <div className="grid items-center gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Reveal><Eyebrow index="02">Why Parity</Eyebrow></Reveal>
          <Reveal delay={0.05}><SectionTitle className="mt-8">Seven things no trade-in quote gives you.</SectionTitle></Reveal>
          <Reveal delay={0.1}>
            <ol className="mt-10 hidden lg:block" data-testid="usp-index">
              {CARDS.map((c, i) => (
                <li key={c.title}>
                  <button data-testid={`usp-index-${i}`} onClick={user(() => setActive(i))} className="group flex w-full items-center gap-4 border-b border-[var(--line)] py-3 text-left">
                    <span className={`font-mono text-xs ${active === i ? "text-[var(--amber)]" : "text-[var(--ink-2)]"}`}>{String(i + 1).padStart(2, "0")}</span>
                    <span className={`font-display text-lg transition-all duration-500 ${active === i ? "translate-x-2 text-white" : "text-[var(--ink-2)] group-hover:text-white"}`}>{c.title}</span>
                    {active === i && <motion.span layoutId="usp-dot" className="ml-auto h-2 w-2 rounded-full bg-[var(--amber)]" />}
                  </button>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
        <div className="lg:col-span-7">
          <div className="relative mx-auto h-[500px] w-full max-w-[560px] md:h-[520px]" data-testid="usp-deck">
            {CARDS.map((c, i) => (
              <DeckCard key={c.title} i={i} card={c} live={live} depth={(i - active + N) % N} onNext={user(next)} onPrev={user(prev)} />
            ))}
          </div>
          <div className="mx-auto mt-16 flex max-w-[560px] items-center justify-between gap-4">
            <div className="flex flex-1 gap-1.5">
              {CARDS.map((c, i) => (
                <button key={c.title} data-testid={`usp-dot-${i}`} aria-label={c.title} onClick={user(() => setActive(i))} className="relative h-1 flex-1 overflow-hidden rounded-full bg-[var(--line)]">
                  {i === active && <motion.span key={`${active}-${auto}`} className="absolute inset-y-0 left-0 bg-[var(--amber)]" initial={{ width: auto ? "0%" : "100%" }} animate={{ width: "100%" }} transition={{ duration: auto ? 6 : 0, ease: "linear" }} />}
                  {i < active && <span className="absolute inset-0 bg-white/40" />}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button data-testid="usp-prev" onClick={user(prev)} className="rounded-full border border-[var(--line)] p-3 transition-colors hover:border-white/40" aria-label="Previous"><ArrowLeft size={18} /></button>
              <button data-testid="usp-next" onClick={user(next)} className="rounded-full bg-[var(--amber)] p-3 text-black transition-transform hover:scale-105" aria-label="Next"><ArrowRight size={18} /></button>
            </div>
          </div>
          <p className="mt-4 flex items-center justify-center gap-2 font-mono text-[11px] text-[var(--ink-2)]"><Hand size={12} /> tap or swipe the top card</p>
        </div>
      </div>
    </section>
  );
};
