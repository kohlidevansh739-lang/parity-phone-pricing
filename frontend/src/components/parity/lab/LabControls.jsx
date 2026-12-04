import { BatteryMedium } from "lucide-react";
import { CURRENCIES } from "@/lib/api";

const SEGMENTS = [["iphone", "iPhone"], ["samsung", "Galaxy"], ["pixel", "Pixel"]];
const SOURCES = [["sample", "Sample sales"], ["market", "Real market · 3.4k"]];
const STORAGES = [64, 128, 256, 512, 1024];
const CONDITIONS = [["mint", "Mint"], ["good", "Good"], ["fair", "Worn"]];

const Pills = ({ items, value, onChange, prefix }) => (
  <div className="flex flex-wrap gap-2">
    {items.map(([v, l]) => (
      <button
        key={v}
        data-testid={`${prefix}-${v}`}
        onClick={() => onChange(v)}
        className={`rounded-full border px-4 py-2 font-mono text-sm transition-colors ${value === v ? "border-[var(--amber)] bg-[var(--amber)] text-black" : "border-[var(--line)] text-[var(--ink-2)] hover:border-white/40 hover:text-white"}`}
      >
        {l}
      </button>
    ))}
  </div>
);

const Field = ({ label, right, children, testid }) => (
  <div data-testid={testid} className="border-b border-[var(--line)] py-6 first:pt-0 last:border-0 last:pb-0">
    <div className="mb-4 flex items-center justify-between font-mono text-xs uppercase tracking-widest text-[var(--ink-2)]">
      <span>{label}</span>{right}
    </div>
    {children}
  </div>
);

const batteryNote = (b) => (b >= 90 ? "no penalty" : b >= 85 ? "−4%" : b >= 80 ? "−8%" : "−18% · below 80%");

export const LabControls = ({ s, set, customOn, models = [], rates }) => (
  <div data-testid="lab-controls">
    {!customOn && (
      <Field testid="field-source" label="Learn from">
        <Pills items={SOURCES} value={s.source} onChange={(v) => set({ source: v, model: "" })} prefix="estimator-source" />
        {s.source === "market" && <p className="mt-3 text-xs text-[var(--ink-2)]">3,386 real used phones (34 brands, public dataset). Messier than the sample — watch R² drop.</p>}
      </Field>
    )}
    {!customOn && s.source === "sample" && (
      <Field testid="field-family" label="Phone family">
        <Pills items={SEGMENTS} value={s.segment} onChange={(v) => set({ segment: v, model: "" })} prefix="estimator-segment" />
      </Field>
    )}
    {!customOn && models.length > 0 && (
      <Field testid="field-model" label={s.source === "market" ? "Brand" : "Exact model"} right={<span className="normal-case tracking-normal">{s.model ? "own formula" : "family formula"}</span>}>
        <Pills items={[["", "All"], ...models.map((m) => [m.name, m.name])]} value={s.model} onChange={(v) => set({ model: v })} prefix="estimator-model" />
      </Field>
    )}
    <Field label="Age" right={<span className="text-lg text-white" data-testid="estimator-age-value">{s.age} mo</span>}>
      <input data-testid="estimator-age-slider" type="range" min={0} max={48} value={s.age} onChange={(e) => set({ age: Number(e.target.value) })} className="parity-range" />
      <div className="mt-2 flex justify-between font-mono text-[11px] text-[var(--ink-2)]"><span>new</span><span>2 yrs</span><span>4 yrs</span></div>
    </Field>
    <Field label="Storage">
      <Pills items={STORAGES.map((g) => [g, g === 1024 ? "1TB" : `${g}GB`])} value={s.storage} onChange={(v) => set({ storage: v })} prefix="estimator-storage" />
    </Field>
    <Field label="Condition">
      <Pills items={CONDITIONS} value={s.condition} onChange={(v) => set({ condition: v })} prefix="estimator-condition" />
    </Field>
    <Field testid="field-battery" label="Battery health" right={<span className="flex items-center gap-1.5 text-lg text-white" data-testid="estimator-battery-value"><BatteryMedium size={18} className={s.battery < 80 ? "text-[var(--rose)]" : "text-[var(--gd)]"} />{s.battery}%</span>}>
      <input data-testid="estimator-battery-slider" type="range" min={60} max={100} value={s.battery} onChange={(e) => set({ battery: Number(e.target.value) })} className="parity-range" />
      <div className="mt-2 font-mono text-[11px] text-[var(--ink-2)]">{batteryNote(s.battery)}</div>
    </Field>
    <Field label="Currency" right={rates ? <span className="flex items-center gap-1.5 normal-case tracking-normal" data-testid="rates-status"><span className={`h-1.5 w-1.5 rounded-full ${rates.live ? "pulse-dot bg-[var(--gd)]" : "bg-[var(--amber)]"}`} />{rates.live ? "live rates" : "fixed rates"}</span> : null}>
      <Pills items={Object.keys(CURRENCIES).map((c) => [c, c])} value={s.currency} onChange={(v) => set({ currency: v })} prefix="estimator-currency" />
    </Field>
    <Field testid="field-offer" label="Got an offer? Test it">
      <div className="flex items-center rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-4 focus-within:border-[var(--amber)]">
        <span className="font-mono text-[var(--ink-2)]">{s.currency}</span>
        <input data-testid="estimator-offer-input" type="number" min={1} placeholder="e.g. 450" value={s.offer} onChange={(e) => set({ offer: e.target.value })} className="w-full bg-transparent px-2 py-3 font-mono text-white outline-none placeholder:text-pink2/60" />
      </div>
    </Field>
  </div>
);
