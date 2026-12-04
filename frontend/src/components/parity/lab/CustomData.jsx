import { useState } from "react";
import { Upload, RotateCcw, Link2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { importCsv } from "@/lib/api";

const EXAMPLE = "age,storage,price\n6,128,610\n12,128,520\n12,256,575\n18,128,455\n24,256,430\n30,128,330\n36,512,360\n9,256,600";
const DEMO_URL = "https://raw.githubusercontent.com/falakian/used-phones-tablets-pricing-dataset/main/used_device_data.csv";

const parse = (text) =>
  text.trim().split(/\r?\n/).map((l) => l.split(",").map((x) => x.trim()))
    .filter((c) => c.length >= 3 && !isNaN(Number(c[0])) && !isNaN(Number(c[1])) && !isNaN(Number(c[2])))
    .map(([age, storage, price]) => ({ age: Number(age), storage: Number(storage), price: Number(price) }))
    .filter((r) => r.storage > 0 && r.price > 0 && r.age >= 0);

export const CustomData = ({ rows, setRows }) => {
  const [text, setText] = useState(EXAMPLE);
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const apply = () => {
    const parsed = parse(text);
    if (parsed.length < 5) { toast.error("Add at least 5 valid rows: age,storage,price"); return; }
    setRows(parsed);
    toast.success(`Trained on your ${parsed.length} sales`);
  };
  const onFile = (e) => {
    const f = e.target.files?.[0];
    if (f) f.text().then(setText);
  };
  const fromLink = (link) => {
    setBusy(true);
    importCsv(link)
      .then((d) => { const r = Array.isArray(d?.rows) ? d.rows : []; setRows(r); toast.success(`Imported ${d?.count ?? r.length} sales from the link`); })
      .catch((e) => toast.error(e?.response?.data?.detail?.toString?.() || "Import failed"))
      .finally(() => setBusy(false));
  };
  return (
    <div data-testid="custom-data-panel" className="rounded-3xl border border-dashed border-[var(--line)] p-5">
      <div className="flex items-center justify-between">
        <div className="font-mono text-xs uppercase tracking-widest text-[var(--ink-2)]">Your sales</div>
        {rows && <button data-testid="custom-data-reset" onClick={() => setRows(null)} className="flex items-center gap-1 font-mono text-xs text-[var(--amber)]"><RotateCcw size={12} /> reset</button>}
      </div>
      <p className="mt-2 text-xs text-[var(--ink-2)]">Paste a Google Sheet (shared "anyone with link") or any CSV link with age / days_used, storage and price columns.</p>
      <div className="mt-3 flex gap-2">
        <div className="flex flex-1 items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--bg)] px-3 focus-within:border-[var(--amber)]">
          <Link2 size={14} className="shrink-0 text-[var(--ink-2)]" />
          <input data-testid="import-url-input" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://docs.google.com/spreadsheets/…" className="w-full bg-transparent py-2 text-xs outline-none" />
        </div>
        <button data-testid="import-url-button" disabled={busy || !url} onClick={() => fromLink(url)} className="rounded-full bg-white px-4 text-sm font-semibold text-black disabled:opacity-40">{busy ? <Loader2 size={14} className="animate-spin" /> : "Import"}</button>
      </div>
      <button data-testid="import-demo-button" disabled={busy} onClick={() => fromLink(DEMO_URL)} className="mt-2 font-mono text-[11px] text-[var(--amber)] underline-offset-4 hover:underline">No sheet? Load a public 3.4k-device dataset →</button>
      <textarea data-testid="custom-data-textarea" value={text} onChange={(e) => setText(e.target.value)} rows={5} className="mt-4 w-full resize-none rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3 font-mono text-xs text-white outline-none focus:border-[var(--amber)]" />
      <div className="mt-3 flex flex-wrap gap-2">
        <button data-testid="custom-data-train" onClick={apply} className="rounded-full border border-[var(--line)] px-4 py-2 text-sm font-semibold hover:border-[var(--amber)]">Train on pasted rows</button>
        <label className="flex cursor-pointer items-center gap-2 rounded-full border border-[var(--line)] px-4 py-2 text-sm text-[var(--ink-2)] hover:text-white">
          <Upload size={14} /> Load .csv
          <input data-testid="custom-data-file" type="file" accept=".csv,text/csv" onChange={onFile} className="hidden" />
        </label>
      </div>
    </div>
  );
};
