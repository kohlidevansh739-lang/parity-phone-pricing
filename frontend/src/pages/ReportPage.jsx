import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { getReport, moneyAt } from "@/lib/api";

const COND = { mint: "Mint", good: "Good", fair: "Worn" };

export default function ReportPage() {
  const { code } = useParams();
  const [r, setR] = useState(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    let live = true;
    getReport(code).then((d) => { if (live) setR(d); }).catch(() => { if (live) setErr(true); });
    return () => { live = false; };
  }, [code]);
  const m = (v) => (r ? moneyAt(v, r.currency, r.rate) : "—");
  const quote = r?.kind === "quote";
  return (
    <section data-testid="report-page" className="mx-auto min-h-[80vh] max-w-[900px] px-5 pb-24 pt-32 md:px-10 md:pt-40">
      {err && <div data-testid="report-error" className="rounded-2xl border border-prose/50 p-5 text-[var(--rose)]">This report doesn't exist or has been removed.</div>}
      {r && (
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
          <div className="font-mono text-xs uppercase tracking-[0.25em] text-[var(--amber)]">{quote ? `Trade-in quote${r.shop ? ` · ${r.shop}` : ""}` : "Buyer inspection report"} · #{r.code}</div>
          <h1 className="mt-5 font-display text-4xl font-bold sm:text-5xl lg:text-6xl">{r.label}</h1>
          <div className="mt-2 font-mono text-sm text-[var(--ink-2)]">{COND[r.condition]} · battery {r.battery}% · {r.age} months · {new Date(r.created_at).toLocaleDateString()}</div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6">
              <div className="font-mono text-xs uppercase tracking-widest text-[var(--ink-2)]">Parity fair value</div>
              <div className="mt-2 font-display text-4xl font-bold">{m(r.fair)}</div>
              <div className="mt-1 font-mono text-sm text-[var(--ink-2)]">band {m(r.low)} – {m(r.high)}</div>
            </div>
            <div className="rounded-3xl border border-[var(--amber)] bg-pamber/10 p-6" data-testid="report-amount">
              <div className="font-mono text-xs uppercase tracking-widest text-[var(--amber)]">{quote ? "We pay you" : "Fair offer after inspection"}</div>
              <div className="mt-2 font-display text-4xl font-bold">{m(r.amount)}</div>
              <div className="mt-1 font-mono text-sm text-[var(--ink-2)]">{quote ? `shop margin ${r.margin}%` : `${Math.round((1 - r.amount / r.fair) * 100)}% below fair value`}</div>
            </div>
          </div>
          {!quote && (
            <div className="mt-6 rounded-3xl border border-[var(--line)] p-6" data-testid="report-items">
              <div className="font-mono text-xs uppercase tracking-widest text-[var(--ink-2)]">Issues found</div>
              {r.items.length ? <ul className="mt-3 space-y-2">{r.items.map((i) => <li key={i} className="flex gap-2 text-sm"><span className="text-[var(--amber)]">→</span>{i}</li>)}</ul> : <p className="mt-3 text-sm text-[var(--ink-2)]">No issues found.</p>}
            </div>
          )}
          <p className="mt-6 text-xs text-[var(--ink-2)]">Fair value comes from two independent methods that agree. Deductions are rule-of-thumb repair-cost estimates.</p>
          <Link to="/lab" data-testid="report-cta" className="mt-8 inline-flex rounded-full bg-[var(--amber)] px-6 py-3 font-semibold text-black">Price your own phone</Link>
        </motion.div>
      )}
    </section>
  );
}
