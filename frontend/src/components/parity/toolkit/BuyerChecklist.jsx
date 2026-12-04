import { useEffect, useRef, useState } from "react";
import { animate, motion } from "framer-motion";
import { Check, ShieldAlert, Share2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { money, createReport, snapshot, siteUrl } from "@/lib/api";

const ITEMS = [
  ["scratches", "Visible screen scratches", 0.05],
  ["cracked", "Cracked screen or back glass", 0.2],
  ["battery", "Battery health below 80%", 0.12],
  ["biometric", "Face ID / fingerprint not working", 0.3],
  ["camera", "Camera blurry, spotted or broken", 0.15],
  ["speaker", "Speaker, mic or buttons faulty", 0.1],
  ["carrier", "Locked to a carrier", 0.1],
  ["accessories", "No box or charger", 0.03],
];

const Count = ({ value, cur, testid, className }) => {
  const [v, setV] = useState(value ?? 0);
  const prev = useRef(value ?? 0);
  useEffect(() => {
    if (typeof value !== "number") return undefined;
    const c = animate(prev.current, value, { duration: 0.5, onUpdate: setV });
    prev.current = value;
    return () => c.stop();
  }, [value]);
  return <div data-testid={testid} className={className}>{money(v, cur)}</div>;
};

export const BuyerChecklist = ({ est, s, customOn }) => {
  const [on, setOn] = useState({});
  const [locked, setLocked] = useState(false);
  const [link, setLink] = useState(null);
  const [busy, setBusy] = useState(false);
  const fair = est?.normal_equation?.price;
  const factor = ITEMS.reduce((f, [id, , d]) => (on[id] ? f * (1 - d) : f), 1);
  const max = typeof fair === "number" ? fair * factor : null;
  const toggle = (id) => { setLink(null); setOn((o) => ({ ...o, [id]: !o[id] })); };
  const share = () => {
    setBusy(true);
    createReport({ ...snapshot(est, s, customOn), kind: "inspection", items: ITEMS.filter(([id]) => on[id]).map(([, l]) => l), amount: max })
      .then(({ code }) => { const url = siteUrl(`/r/${code}`); setLink(url); navigator.clipboard?.writeText(url).catch(() => {}); toast.success("Report link copied — send it to the seller"); })
      .catch(() => toast.error("Could not create the report"))
      .finally(() => setBusy(false));
  };
  return (
    <div className="grid gap-6 lg:grid-cols-5" data-testid="buyer-checklist">
      <div className="lg:col-span-3">
        <div className="mb-3 font-mono text-xs uppercase tracking-widest text-[var(--ink-2)]">Tick anything you find while inspecting</div>
        <div className="grid gap-2 sm:grid-cols-2">
          {ITEMS.map(([id, label, d]) => (
            <motion.button whileTap={{ scale: 0.97 }} key={id} data-testid={`checklist-item-${id}`} onClick={() => toggle(id)} className={`flex items-center gap-3 rounded-2xl border p-4 text-left text-sm transition-colors ${on[id] ? "border-[var(--amber)] bg-pamber/10" : "border-[var(--line)] hover:border-white/30"}`}>
              <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${on[id] ? "border-[var(--amber)] bg-[var(--amber)] text-black" : "border-[var(--line)]"}`}>{on[id] && <Check size={14} />}</span>
              <span className="flex-1">{label}</span>
              <span className="font-mono text-xs text-[var(--ink-2)]">−{Math.round(d * 100)}%</span>
            </motion.button>
          ))}
          <motion.button whileTap={{ scale: 0.97 }} data-testid="checklist-item-locked" onClick={() => setLocked(!locked)} className={`flex items-center gap-3 rounded-2xl border p-4 text-left text-sm transition-colors sm:col-span-2 ${locked ? "border-[var(--rose)] bg-prose/10" : "border-[var(--line)] hover:border-white/30"}`}>
            <ShieldAlert size={18} className="shrink-0 text-[var(--rose)]" />
            <span className="flex-1">Still signed in to iCloud / Google account (activation lock)</span>
            <span className="font-mono text-xs text-[var(--rose)]">deal-breaker</span>
          </motion.button>
        </div>
        <p className="mt-3 text-xs text-[var(--ink-2)]">Deductions are rule-of-thumb repair-cost estimates, applied on top of the lab's fair price.</p>
      </div>
      <div className="lg:col-span-2">
        {locked ? (
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} data-testid="checklist-walk-away" className="flex h-full flex-col justify-center rounded-3xl border border-[var(--rose)] bg-prose/10 p-8">
            <ShieldAlert size={32} className="text-[var(--rose)]" />
            <div className="mt-4 font-display text-3xl font-bold">Don't buy it.</div>
            <p className="mt-2 text-sm text-[var(--ink-2)]">A phone still locked to someone's account can be bricked remotely. Ask the seller to sign out in front of you — or walk away.</p>
          </motion.div>
        ) : (
          <div className="flex h-full flex-col justify-between rounded-3xl border border-[var(--line)] bg-[var(--bg)] p-8">
            <div>
              <div className="font-mono text-xs uppercase tracking-widest text-[var(--ink-2)]">Offer no more than</div>
              <Count value={max} cur={s.currency} testid="checklist-max-offer" className="mt-2 font-display text-5xl font-bold" />
              <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-[var(--line)]"><motion.div className="h-full bg-[var(--amber)]" animate={{ width: `${factor * 100}%` }} transition={{ type: "spring", stiffness: 120, damping: 20 }} /></div>
              <div className="mt-2 font-mono text-xs text-[var(--ink-2)]">{Math.round((1 - factor) * 100)}% off the fair price of {money(fair, s.currency)}</div>
            </div>
            <div className="mt-8 border-t border-[var(--line)] pt-5">
              <div className="font-mono text-xs uppercase tracking-widest text-[var(--ink-2)]">Open the conversation at</div>
              <Count value={max != null ? max * 0.9 : null} cur={s.currency} testid="checklist-opening-offer" className="mt-1 font-mono text-2xl text-[var(--gd)]" />
              <button data-testid="checklist-share-button" onClick={share} disabled={busy || max == null} className="mt-5 flex items-center gap-2 rounded-full border border-[var(--line)] px-4 py-2 text-sm hover:border-[var(--amber)] hover:text-[var(--amber)] disabled:opacity-40">{busy ? <Loader2 size={14} className="animate-spin" /> : <Share2 size={14} />} Share report with seller</button>
              {link && <a href={link} target="_blank" rel="noreferrer" data-testid="checklist-report-link" className="mt-2 block truncate font-mono text-xs text-[var(--amber)] underline underline-offset-4">{link}</a>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
