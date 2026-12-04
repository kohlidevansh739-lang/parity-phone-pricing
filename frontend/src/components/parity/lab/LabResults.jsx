import { useEffect, useRef, useState } from "react";
import { motion, animate } from "framer-motion";
import { CheckCircle2, AlertTriangle, Copy, Share2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { money } from "@/lib/api";
import { ShareCard } from "./ShareCard";

const Ticker = ({ value, cur, testid, className }) => {
  const [v, setV] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    if (typeof value !== "number") return undefined;
    const from = typeof prev.current === "number" ? prev.current : value;
    prev.current = value;
    const c = animate(from, value, { duration: 0.6, ease: [0.22, 1, 0.36, 1], onUpdate: setV });
    return () => c.stop();
  }, [value]);
  return <div data-testid={testid} className={className}>{money(v, cur)}</div>;
};

const Progress = ({ pct, color, label, duration }) => (
  <div className="mt-4">
    <div className="h-1 overflow-hidden rounded-full bg-[var(--line)]">
      <motion.div className="h-full rounded-full" style={{ background: color }} initial={{ width: 0 }} whileInView={{ width: `${Math.max(pct, 2)}%` }} viewport={{ once: false }} transition={{ duration, ease: [0.22, 1, 0.36, 1] }} />
    </div>
    <div className="mt-1.5 font-mono text-[11px] text-[var(--ink-2)]">{label}</div>
  </div>
);

const spring = { type: "spring", stiffness: 140, damping: 20 };
const Mark = ({ left, color, label, up }) => (
  <motion.div className="absolute top-0 -translate-x-1/2" initial={false} animate={{ left }} transition={spring}>
    <div className="mx-auto h-5 w-0.5" style={{ background: color }} />
    <div className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-xs ${up ? "-top-5" : "top-6"}`} style={{ color }}>{label}</div>
  </motion.div>
);

const RangeBar = ({ est, cur }) => {
  const low = est?.range?.low;
  const high = est?.range?.high;
  const price = est?.normal_equation?.price;
  const list = est?.selling?.list_at;
  const offer = est?.offer?.offer;
  if ([low, high, price, list].some((v) => typeof v !== "number")) return null;
  const min = Math.min(low, offer ?? low) * 0.85;
  const max = Math.max(list, high, offer ?? high) * 1.05;
  const pos = (v) => ((v - min) / (max - min)) * 100;
  const at = (v) => `${pos(v)}%`;
  return (
    <div data-testid="range-bar" className="relative mb-7 mt-9 h-5">
      <div className="absolute inset-x-0 top-2 h-1 rounded-full bg-[var(--line)]" />
      <motion.div className="absolute top-1.5 h-2 rounded-full bg-pamber/40" initial={false} animate={{ left: at(low), width: `${pos(high) - pos(low)}%` }} transition={spring} />
      <Mark left={at(price)} color="#f4f6fb" label={`fair ${money(price, cur)}`} up />
      <Mark left={at(list)} color="#38BDF8" label="list-at" />
      <Mark left={at(low)} color="#a3b0c2" label="walk-away" />
      {typeof offer === "number" && <Mark left={at(offer)} color="#F43F5E" label="offer" up />}
    </div>
  );
};

const MethodCard = ({ color, title, symbol, price, theta, extra, testid, cur, progress, cardId }) => (
  <motion.div data-testid={cardId} whileHover={{ y: -4 }} className="relative overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-5">
    <motion.div className="absolute left-0 top-0 w-1" style={{ background: color }} initial={{ height: 0 }} whileInView={{ height: "100%" }} viewport={{ once: true }} transition={{ duration: 1 }} />
    <div className="font-mono text-[11px] uppercase tracking-widest" style={{ color }}>{title}</div>
    <div className="mt-1 font-mono text-xs text-[var(--ink-2)]">{symbol}</div>
    <Ticker value={price} cur={cur} testid={testid} className="mt-4 font-display text-4xl font-bold md:text-5xl" />
    <div className="mt-4 space-y-1 font-mono text-[11px] text-[var(--ink-2)]">
      <div>θ₀ {theta?.base?.toFixed(4)}</div>
      <div>θ₁ {theta?.per_month?.toFixed(4)}</div>
      <div>θ₂ {theta?.per_doubling?.toFixed(4)}</div>
      {extra && <div className="pt-1 text-white/80">{extra}</div>}
    </div>
    {progress && <Progress color={color} {...progress} />}
  </motion.div>
);

const OFFER_STYLE = { lowball: ["var(--rose)", "Lowball — below the fair band"], fair: ["var(--gd)", "Fair — inside the band"], overpriced: ["var(--amber)", "Above the fair band"] };
const LABELS = { iphone: "iPhone", samsung: "Galaxy", pixel: "Pixel" };

const useShare = (est, s, label) => {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const share = async () => {
    if (!ref.current) return;
    setBusy(true);
    try {
      const { toPng } = await import("html-to-image");
      const url = await toPng(ref.current, { pixelRatio: 1, cacheBust: true, skipFonts: false });
      const blob = await (await fetch(url)).blob();
      const file = new File([blob], "parity-price.png", { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: "Parity fair price" });
      else { const a = document.createElement("a"); a.href = url; a.download = "parity-price.png"; a.click(); }
      toast.success("Price card ready");
    } catch (e) {
      if (e?.name !== "AbortError") toast.error("Could not create the card");
    } finally { setBusy(false); }
  };
  const node = <div className="pointer-events-none fixed -left-[2000px] top-0" aria-hidden><ShareCard ref={ref} est={est} s={s} label={label} /></div>;
  return { share, busy, node };
};

export const LabResults = ({ est, s, customOn }) => {
  const cur = s.currency;
  const ne = est?.normal_equation;
  const gd = est?.gradient_descent;
  const p = est?.parity;
  const offer = est?.offer;
  const label = customOn ? "Your data" : s.model || (s.source === "market" ? "Market" : LABELS[s.segment]);
  const { share, busy, node } = useShare(est, s, label);
  const copy = () => {
    const t = `Parity fair price: ${money(ne?.price, cur)} (range ${money(est?.range?.low, cur)}–${money(est?.range?.high, cur)}). Closed-form and gradient descent agree within ${p?.pct?.toExponential(2)}%.`;
    navigator.clipboard?.writeText(t).then(() => toast.success("Price proof copied"), () => toast.error("Could not copy"));
  };
  return (
    <div className="space-y-4" data-testid="lab-results">
      {node}
      <div className="grid gap-4 sm:grid-cols-2" data-testid="lab-method-cards">
        <MethodCard cardId="method-card-ne" cur={cur} color="var(--ne)" title="Method A · Normal equation" symbol="θ = (XᵀX)⁻¹Xᵀy" price={ne?.price} theta={ne?.theta} testid="normal-eq-price-display" progress={{ pct: 100, duration: 0.35, label: "solved in 1 step" }} />
        <MethodCard cardId="method-card-gd" cur={cur} color="var(--gd)" title="Method B · Gradient descent" symbol="θ ← θ − α∇J(θ)" price={gd?.price} theta={gd?.theta} extra={gd ? `converged @ epoch ${gd.converged_at} / ${gd.epochs}` : null} testid="gradient-desc-price-display" progress={gd ? { pct: (gd.converged_at / gd.epochs) * 100, duration: 1.6, label: `${gd.converged_at} small steps to the same answer` } : null} />
      </div>
      <div data-testid="parity-delta-badge" className={`flex flex-col gap-3 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between ${p?.agree ? "border-pgd/40 bg-pgd/5" : "border-pamber/40 bg-pamber/5"}`}>
        <div className="flex items-start gap-3">
          {p?.agree ? <CheckCircle2 className="mt-0.5 shrink-0 text-[var(--gd)]" /> : <AlertTriangle className="mt-0.5 shrink-0 text-[var(--amber)]" />}
          <div>
            <div className="font-semibold">{p?.agree ? "Parity verified — both proofs agree" : "Methods disagree"}</div>
            <p className="mt-1 text-sm text-[var(--ink-2)]">{p?.explanation}</p>
          </div>
        </div>
        <div className="shrink-0 font-mono text-sm sm:text-right">
          <div>Δ {p?.pct?.toExponential(2)}%</div>
          <div className="text-[var(--ink-2)]">max |Δθ| {p?.max_theta_diff?.toExponential(2)}</div>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div data-testid="fair-range-card" className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-5 sm:col-span-2">
          <div className="flex justify-between font-mono text-[11px] uppercase tracking-widest text-[var(--ink-2)]"><span>Fair price band (80%)</span><span>R² {est?.range?.r2}</span></div>
          <div className="mt-2 font-mono text-2xl" data-testid="fair-range-display">{money(est?.range?.low, cur)} – {money(est?.range?.high, cur)}</div>
          <RangeBar est={est} cur={cur} />
          <div className="mt-4 grid grid-cols-3 gap-3 border-t border-[var(--line)] pt-4 font-mono text-xs">
            <div><div className="text-[var(--ink-2)]">List at</div><div className="mt-1 text-base text-white" data-testid="list-at-display">{money(est?.selling?.list_at, cur)}</div></div>
            <div><div className="text-[var(--ink-2)]">Walk away</div><div className="mt-1 text-base text-white">{money(est?.selling?.walk_away, cur)}</div></div>
            <div><div className="text-[var(--ink-2)]">Typical trade-in</div><div className="mt-1 text-base text-white">{money(est?.selling?.trade_in_typical, cur)}</div></div>
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-5">
          <div className="font-mono text-[11px] uppercase tracking-widest text-[var(--ink-2)]">Wait 6 months?</div>
          <div className="mt-2 font-mono text-2xl text-[var(--rose)]" data-testid="sell-timing-display">−{money(est?.timing?.loss_6_months, cur)}</div>
          <p className="mt-2 text-xs text-[var(--ink-2)]">Value lost by holding until month {Number(s.age) + 6}.</p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-[var(--line)]">
            <motion.div className="h-full rounded-full bg-[var(--amber)]" initial={{ width: "100%" }} whileInView={{ width: est?.normal_equation?.price ? `${(est.timing.in_6_months / est.normal_equation.price) * 100}%` : "100%" }} viewport={{ once: false }} transition={{ duration: 2.2, ease: "easeInOut" }} />
          </div>
          <div className="mt-1.5 flex justify-between font-mono text-xs text-[var(--ink-2)]"><span>today</span><span>+6 mo</span></div>
        </div>
      </div>
      {offer && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} data-testid="offer-verdict" className="rounded-2xl border p-5" style={{ borderColor: OFFER_STYLE[offer.label][0] }}>
          <div className="font-semibold" style={{ color: OFFER_STYLE[offer.label][0] }}>{OFFER_STYLE[offer.label][1]}</div>
          <p className="mt-1 font-mono text-sm text-[var(--ink-2)]">Offer {money(offer.offer, cur)} is {money(Math.abs(offer.gap), cur)} {offer.gap < 0 ? "below" : "above"} fair · z = {offer.z}</p>
        </motion.div>
      )}
      <div data-testid="lab-share-row" className="flex flex-col gap-3 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-5 lg:flex-row lg:items-center lg:justify-between">
        <code data-testid="formula-equation-preview" className="font-mono text-xs leading-relaxed text-[var(--ink-2)] sm:text-sm">
          price(USD) = <span className="text-white">{ne?.theta?.base?.toFixed(1)}</span> <span className="text-[var(--ne)]">{ne?.theta?.per_month?.toFixed(2)}</span>×{s.age}mo + <span className="text-[var(--gd)]">{ne?.theta?.per_doubling?.toFixed(2)}</span>×log₂({s.storage}/64) × {est?.condition_multiplier}
        </code>
        <div className="flex shrink-0 gap-2">
          <button data-testid="copy-proof-button" onClick={copy} className="flex items-center gap-2 rounded-full border border-[var(--line)] px-4 py-2 text-sm hover:border-[var(--amber)] hover:text-[var(--amber)]"><Copy size={14} /> Copy</button>
          <button data-testid="share-card-button" onClick={share} disabled={!est || busy} className="flex items-center gap-2 rounded-full bg-[var(--amber)] px-4 py-2 text-sm font-semibold text-black disabled:opacity-50">{busy ? <Loader2 size={14} className="animate-spin" /> : <Share2 size={14} />} Price card</button>
        </div>
      </div>
    </div>
  );
};
