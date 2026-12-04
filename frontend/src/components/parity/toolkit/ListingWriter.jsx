import { useMemo, useState } from "react";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { money, phoneLabel } from "@/lib/api";

const PLATFORMS = [["marketplace", "Marketplace"], ["ebay", "eBay"], ["chat", "WhatsApp"]];
const COND = { mint: "Mint — no visible marks", good: "Good — light signs of use", fair: "Worn — visible scratches" };

const write = ({ platform, est, s, label, price, extras }) => {
  const c = s.currency;
  const p = money(price, c);
  const range = `${money(est?.range?.low, c)}–${money(est?.range?.high, c)}`;
  const years = s.age >= 12 ? `${(s.age / 12).toFixed(1)} years` : `${s.age} months`;
  const extra = extras.trim() ? `\n${extras.trim()}` : "";
  const proof = `Priced with Parity: two independent methods agree on a fair range of ${range}.`;
  if (platform === "chat") return `Selling my ${label} — ${p}.\n${COND[s.condition]}, battery ${s.battery}%, ${years} old.${extra}\n${proof}`;
  const head = platform === "ebay" ? `${label} · ${COND[s.condition].split(" —")[0]} · Battery ${s.battery}%` : `${label} — ${p}`;
  return `${head}\n\nCondition: ${COND[s.condition]}\nBattery health: ${s.battery}%\nAge: ${years}\nStorage: ${label.split(" ").pop()}${extra}\n\nAsking ${p}. ${proof}\nSerious offers only — happy to show the price breakdown.`;
};

export const ListingWriter = ({ est, s, customOn }) => {
  const [platform, setPlatform] = useState("marketplace");
  const [extras, setExtras] = useState("");
  const [price, setPrice] = useState(null);
  const label = phoneLabel(s, customOn);
  const asking = price ?? est?.selling?.list_at;
  const text = useMemo(() => (est ? write({ platform, est, s, label, price: asking, extras }) : ""), [platform, est, s, label, asking, extras]);
  const copy = () => navigator.clipboard?.writeText(text).then(() => toast.success("Listing copied"), () => toast.error("Could not copy"));
  const presets = [["list", "List-at", est?.selling?.list_at], ["fair", "Fair", est?.normal_equation?.price], ["quick", "Quick sale", est?.range?.low]];
  return (
    <div className="grid gap-6 lg:grid-cols-5" data-testid="listing-writer">
      <div className="space-y-6 lg:col-span-2">
        <div>
          <div className="mb-3 font-mono text-xs uppercase tracking-widest text-[var(--ink-2)]">Where are you posting?</div>
          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map(([id, l]) => <button key={id} data-testid={`listing-platform-${id}`} onClick={() => setPlatform(id)} className={`rounded-full border px-4 py-2 text-sm transition-colors ${platform === id ? "border-[var(--amber)] bg-[var(--amber)] text-black" : "border-[var(--line)] text-[var(--ink-2)] hover:text-white"}`}>{l}</button>)}
          </div>
        </div>
        <div>
          <div className="mb-3 font-mono text-xs uppercase tracking-widest text-[var(--ink-2)]">Asking price</div>
          <div className="flex flex-wrap gap-2">
            {presets.map(([id, l, v]) => <button key={id} data-testid={`listing-price-${id}`} onClick={() => setPrice(v)} className={`rounded-full border px-4 py-2 font-mono text-sm transition-colors ${asking === v ? "border-white bg-white text-black" : "border-[var(--line)] text-[var(--ink-2)] hover:text-white"}`}>{l} · {money(v, s.currency)}</button>)}
          </div>
        </div>
        <div>
          <div className="mb-3 font-mono text-xs uppercase tracking-widest text-[var(--ink-2)]">Anything else to mention?</div>
          <textarea data-testid="listing-extras-input" value={extras} onChange={(e) => setExtras(e.target.value)} rows={3} placeholder="e.g. Comes with original box and case" className="w-full resize-none rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3 text-sm outline-none focus:border-[var(--amber)]" />
        </div>
        <p className="text-xs text-[var(--ink-2)]">Uses the phone you set up in the live lab above.</p>
      </div>
      <div className="lg:col-span-3">
        <div className="relative rounded-3xl border border-[var(--line)] bg-[var(--bg)] p-6">
          <pre data-testid="listing-output" className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-white">{text || "Set up a phone in the live lab first."}</pre>
          <button data-testid="listing-copy-button" onClick={copy} disabled={!text} className="mt-6 flex items-center gap-2 rounded-full bg-[var(--amber)] px-5 py-2.5 text-sm font-semibold text-black disabled:opacity-40"><Copy size={14} /> Copy listing</button>
        </div>
      </div>
    </div>
  );
};
