import { useCallback, useEffect, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Lock, Handshake, Hourglass, Copy, ShieldCheck, XCircle } from "lucide-react";
import { toast } from "sonner";
import { getDeal, sendOffer, moneyAt } from "@/lib/api";

const COND = { mint: "Mint", good: "Good", fair: "Worn" };

const Pact = ({ d, price }) => {
  const m = (v) => moneyAt(v, d.currency, d.rate);
  const text = `PARITY PRICE PACT #${d.code}\n${d.label} · ${COND[d.condition]} · battery ${d.battery}% · ${d.age} months\nAgreed price: ${m(price)} (fair value ${m(d.fair)})\nBoth sides agree: no renegotiation at the meetup unless an undisclosed flaw is found.`;
  const copy = () => navigator.clipboard?.writeText(text).then(() => toast.success("Pact copied — paste it into your chat"), () => toast.error("Could not copy"));
  return (
    <motion.div initial={{ opacity: 0, y: 30, rotateX: -12 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ delay: 0.5, duration: 0.9, ease: [0.22, 1, 0.36, 1] }} data-testid="price-pact" className="mt-8 rounded-3xl border border-[var(--gd)] bg-pgd/5 p-7" style={{ transformPerspective: 900 }}>
      <div className="flex items-center justify-between font-mono text-xs uppercase tracking-widest"><span className="flex items-center gap-2 text-[var(--gd)]"><ShieldCheck size={14} /> Price pact</span><span className="text-[var(--ink-2)]">#{d.code}</span></div>
      <div className="mt-4 font-display text-2xl font-semibold">{d.label} · {COND[d.condition]} · battery {d.battery}%</div>
      <p className="mt-3 text-sm text-[var(--ink-2)]">Both sides agreed to <span className="text-white">{m(price)}</span>. The price is final at the meetup unless the buyer finds a flaw that wasn't disclosed — check with the <Link to="/lab#toolkit" className="text-[var(--amber)] underline underline-offset-4">inspection checklist</Link>.</p>
      <button data-testid="pact-copy-button" onClick={copy} className="mt-5 flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black"><Copy size={14} /> Copy pact</button>
    </motion.div>
  );
};

const Result = ({ d }) => {
  const m = (v) => moneyAt(v, d.currency, d.rate);
  if (d.result.match) {
    return (
      <div data-testid="deal-result-match">
        <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 160, damping: 14 }} className="flex items-center gap-3 text-[var(--gd)]"><Handshake size={28} /><span className="font-mono text-sm uppercase tracking-widest">Offers overlap</span></motion.div>
        <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15, duration: 0.8, ease: [0.22, 1, 0.36, 1] }} className="mt-4 font-display text-6xl font-bold sm:text-8xl" data-testid="deal-price">{m(d.result.price)}</motion.div>
        <p className="mt-3 text-[var(--ink-2)]">Parity splits the overlap evenly. Neither side ever sees the other's number.</p>
        <Pact d={d} price={d.result.price} />
      </div>
    );
  }
  return (
    <div data-testid="deal-result-nomatch">
      <div className="flex items-center gap-3 text-[var(--rose)]"><XCircle size={28} /><span className="font-mono text-sm uppercase tracking-widest">No overlap</span></div>
      <div className="mt-4 font-display text-5xl font-bold sm:text-7xl">{d.result.gap_pct}% apart</div>
      <p className="mt-3 max-w-xl text-[var(--ink-2)]">The prices didn't meet, and neither number is revealed. Fair value is {m(d.fair)} ({m(d.low)}–{m(d.high)}) — if you're still keen, open a new room and aim closer to the band.</p>
      <Link to="/deal-room" data-testid="deal-new-room" className="mt-6 inline-flex rounded-full bg-[var(--amber)] px-6 py-3 font-semibold text-black">Open a new room</Link>
    </div>
  );
};

const SealedInput = ({ d, onSubmit, busy }) => {
  const [v, setV] = useState("");
  const seller = d.role === "seller";
  return (
    <div data-testid="deal-sealed-form">
      <div className="font-mono text-xs uppercase tracking-widest text-[var(--amber)]">You are the {d.role}</div>
      <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">{seller ? "The lowest price you'd accept" : "The most you'd pay"}</h2>
      <p className="mt-2 text-sm text-[var(--ink-2)]">Sealed: the other side never sees it. It locks in once sent — be honest, not tactical.</p>
      <div className="mt-6 flex max-w-md items-center rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-4 focus-within:border-[var(--amber)]">
        <span className="font-mono text-[var(--ink-2)]">{d.currency}</span>
        <input data-testid="deal-offer-input" type="number" min={1} value={v} onChange={(e) => setV(e.target.value)} placeholder={String(Math.round(d.fair * d.rate))} className="w-full bg-transparent px-3 py-4 font-mono text-2xl outline-none" />
      </div>
      <button data-testid="deal-submit-button" disabled={busy || !(Number(v) > 0)} onClick={() => onSubmit(Number(v) / d.rate)} className="mt-4 flex items-center gap-2 rounded-full bg-[var(--amber)] px-6 py-3 font-semibold text-black disabled:opacity-40"><Lock size={16} /> Seal my price</button>
    </div>
  );
};

export default function DealPage() {
  const { code } = useParams();
  const [params] = useSearchParams();
  const k = params.get("k") || "";
  const [d, setD] = useState(null);
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => getDeal(code, k).then(setD).catch((e) => setErr(e?.response?.data?.detail?.toString?.() || "Could not open this room")), [code, k]);
  useEffect(() => { load(); }, [load]);
  const waiting = d && !d.result && d.my_offer != null;
  useEffect(() => {
    if (!waiting) return undefined;
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [waiting, load]);
  const submit = (amount) => { setBusy(true); sendOffer(code, k, amount).then(setD).catch((e) => toast.error(e?.response?.data?.detail?.toString?.() || "Could not seal")).finally(() => setBusy(false)); };
  const m = (v) => (d ? moneyAt(v, d.currency, d.rate) : "—");
  return (
    <section data-testid="deal-page" className="mx-auto min-h-[80vh] max-w-[1100px] px-5 pb-24 pt-32 md:px-10 md:pt-40">
      <div className="font-mono text-xs uppercase tracking-[0.25em] text-[var(--ink-2)]">Sealed deal room {d && `· #${d.code}`}</div>
      {err && <div data-testid="deal-error" className="mt-8 rounded-2xl border border-prose/50 p-5 text-[var(--rose)]">{err}</div>}
      {d && (
        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <div className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6" data-testid="deal-phone-card">
              <div className="font-display text-2xl font-semibold">{d.label}</div>
              <div className="mt-1 font-mono text-xs text-[var(--ink-2)]">{COND[d.condition]} · battery {d.battery}% · {d.age} months</div>
              <div className="mt-6 font-mono text-xs uppercase tracking-widest text-[var(--ink-2)]">Parity fair value</div>
              <div className="mt-1 font-display text-4xl font-bold">{m(d.fair)}</div>
              <div className="mt-1 font-mono text-sm text-[var(--ink-2)]">band {m(d.low)} – {m(d.high)}</div>
              <div className="mt-6 space-y-2 border-t border-[var(--line)] pt-5 font-mono text-xs">
                {[["Seller", d.seller_submitted], ["Buyer", d.buyer_submitted]].map(([r, ok]) => (
                  <div key={r} className="flex items-center justify-between" data-testid={`deal-status-${r.toLowerCase()}`}><span className="text-[var(--ink-2)]">{r}</span><span className={ok ? "text-[var(--gd)]" : "text-[var(--ink-2)]"}>{ok ? "● sealed" : "○ waiting"}</span></div>
                ))}
              </div>
            </div>
          </aside>
          <div className="lg:col-span-8">
            {d.result ? <Result d={d} /> : d.my_offer != null ? (
              <div data-testid="deal-waiting">
                <Hourglass className="animate-pulse text-[var(--amber)]" size={28} />
                <h2 className="mt-4 font-display text-3xl font-bold sm:text-4xl">Sealed at {m(d.my_offer)}.</h2>
                <p className="mt-2 text-[var(--ink-2)]">Waiting for the {d.role === "seller" ? "buyer" : "seller"}. This page updates by itself.</p>
              </div>
            ) : <SealedInput d={d} onSubmit={submit} busy={busy} />}
          </div>
        </div>
      )}
    </section>
  );
}
