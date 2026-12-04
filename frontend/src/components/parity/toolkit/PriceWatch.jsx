import { useState } from "react";
import { motion } from "framer-motion";
import { BellRing, Trash2, Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { addWatch, removeWatch, money, phoneLabel } from "@/lib/api";

const WatchRow = ({ w, cur, onRemove }) => {
  const span = Math.max(w.saved_price - w.threshold, 1);
  const pct = Math.min(Math.max(((w.projected_now - w.threshold) / span) * 100, 0), 100);
  return (
    <motion.li layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} data-testid={`watch-item-${w.id}`} className={`rounded-2xl border p-5 ${w.crossed ? "border-[var(--rose)] bg-prose/10" : "border-[var(--line)] bg-[var(--bg)]"}`}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="font-display text-lg font-semibold">{w.label}</div>
          <div className="mt-1 font-mono text-xs text-[var(--ink-2)]">saved at {money(w.saved_price, cur)} · now ≈ {money(w.projected_now, cur)}</div>
        </div>
        <button data-testid={`watch-remove-${w.id}`} onClick={() => onRemove(w.id)} aria-label="Remove" className="rounded-full border border-[var(--line)] p-2 text-[var(--ink-2)] hover:border-[var(--rose)] hover:text-[var(--rose)]"><Trash2 size={14} /></button>
      </div>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[var(--line)]">
        <motion.div className={`h-full ${w.crossed ? "bg-[var(--rose)]" : "bg-[var(--amber)]"}`} initial={{ width: "100%" }} animate={{ width: `${pct}%` }} transition={{ duration: 1.2 }} />
      </div>
      <div className="mt-2 font-mono text-xs" data-testid={`watch-status-${w.id}`}>
        {w.crossed ? <span className="text-[var(--rose)]">Dropped below {money(w.threshold, cur)} — sell now or expect less</span> : <span className="text-[var(--ink-2)]">Drops below <span className="text-white">{money(w.threshold, cur)}</span> in about <span className="text-white">{w.days_left} days</span></span>}
      </div>
    </motion.li>
  );
};

export const PriceWatch = ({ est, s, customOn, watches, setWatches }) => {
  const [busy, setBusy] = useState(false);
  const price = est?.normal_equation?.price;
  const perMonth = (est?.normal_equation?.theta?.per_month ?? 0) * (est?.condition_multiplier ?? 1);
  const save = () => {
    if (typeof price !== "number") return;
    setBusy(true);
    addWatch({ label: phoneLabel(s, customOn), storage: s.storage, age_at_save: s.age, saved_price: price, per_month: Math.min(perMonth, 0) })
      .then((w) => { setWatches((l) => [w, ...l]); toast.success(`Watching ${w.label}`); })
      .catch((e) => toast.error(e?.response?.data?.detail?.toString?.() || "Could not save"))
      .finally(() => setBusy(false));
  };
  const remove = (id) => removeWatch(id).then(() => setWatches((l) => l.filter((w) => w.id !== id))).catch(() => toast.error("Could not remove"));
  return (
    <div className="grid gap-6 lg:grid-cols-5" data-testid="price-watch">
      <div className="lg:col-span-2">
        <div className="rounded-3xl border border-[var(--line)] bg-[var(--bg)] p-7">
          <BellRing className="text-[var(--amber)]" />
          <div className="mt-5 font-display text-2xl font-semibold">{phoneLabel(s, customOn)}</div>
          <div className="mt-1 font-mono text-sm text-[var(--ink-2)]">worth {money(price, s.currency)} today · loses ≈ {money(Math.abs(perMonth), s.currency)}/month</div>
          <button data-testid="watch-save-button" onClick={save} disabled={busy || typeof price !== "number"} className="mt-6 flex items-center gap-2 rounded-full bg-[var(--amber)] px-5 py-2.5 text-sm font-semibold text-black disabled:opacity-40">{busy ? <Loader2 size={14} className="animate-spin" /> : <Plus size={14} />} Watch this phone</button>
          <p className="mt-4 text-xs text-[var(--ink-2)]">Parity flags each phone just before it slips into the next lower $50 band. Alerts show here and as a pop-up when you come back — saved on this browser only, no sign-up.</p>
        </div>
      </div>
      <div className="lg:col-span-3">
        {watches.length ? (
          <ul className="space-y-3" data-testid="watch-list">{watches.map((w) => <WatchRow key={w.id} w={w} cur={s.currency} onRemove={remove} />)}</ul>
        ) : (
          <div data-testid="watch-empty" className="flex h-full min-h-[220px] items-center justify-center rounded-3xl border border-dashed border-[var(--line)] p-8 text-center text-sm text-[var(--ink-2)]">No phones watched yet. Save the one from the lab to start the countdown.</div>
        )}
      </div>
    </div>
  );
};
