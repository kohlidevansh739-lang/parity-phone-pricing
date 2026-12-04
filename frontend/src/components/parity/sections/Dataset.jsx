import { useEffect, useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import { Reveal, Eyebrow, SectionTitle } from "../Common";
import { fetchDataset, money } from "@/lib/api";

const SEGS = [["iphone", "iPhone"], ["samsung", "Galaxy"], ["pixel", "Pixel"], ["market", "Real market"]];

export const Dataset = () => {
  const [seg, setSeg] = useState("iphone");
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState("");
  useEffect(() => {
    let live = true;
    fetchDataset(seg).then((r) => { if (live) setRows(r); }).catch(() => { if (live) setRows([]); });
    return () => { live = false; };
  }, [seg]);
  const shown = useMemo(() => rows.filter((r) => `${r.model} ${r.storage}`.toLowerCase().includes(q.toLowerCase())), [rows, q]);
  const download = () => {
    const csv = ["model,age,storage,price", ...rows.map((r) => `${r.model},${r.age},${r.storage},${r.price}`)].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `parity-sample-${seg}.csv`;
    a.click();
  };
  return (
    <section id="data" data-testid="dataset-explorer-section" className="border-t border-[var(--line)] bg-[#0d0e12] py-28 md:py-36">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <Reveal><Eyebrow index="02">Dataset</Eyebrow></Reveal>
        <div className="mt-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <Reveal><SectionTitle>The sales it learns from.</SectionTitle></Reveal>
          <Reveal delay={0.1}><p className="max-w-md text-sm text-[var(--ink-2)]">iPhone / Galaxy / Pixel tabs are illustrative sample sales shaped to published depreciation rates. <span className="text-white">Real market</span> is a public dataset of 3,386 used devices (<a className="underline underline-offset-4 hover:text-[var(--amber)]" href="https://github.com/falakian/used-phones-tablets-pricing-dataset" target="_blank" rel="noreferrer">source</a>, prices converted from EUR) — first 300 shown.</p></Reveal>
        </div>
        <div className="mt-10 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {SEGS.map(([id, l]) => (
              <button key={id} data-testid={`dataset-seg-${id}`} onClick={() => setSeg(id)} className={`rounded-full px-4 py-2 font-mono text-xs ${seg === id ? "bg-white text-black" : "border border-[var(--line)] text-[var(--ink-2)]"}`}>{l}</button>
            ))}
          </div>
          <div className="flex gap-2">
            <div className="flex flex-1 items-center gap-2 rounded-full border border-[var(--line)] px-4">
              <Search size={14} className="text-[var(--ink-2)]" />
              <input data-testid="dataset-search-input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search model or GB" className="w-full bg-transparent py-2 text-sm outline-none md:w-48" />
            </div>
            <button data-testid="dataset-download-btn" onClick={download} className="flex items-center gap-2 rounded-full border border-[var(--line)] px-4 py-2 text-sm hover:border-[var(--amber)]"><Download size={14} /> CSV</button>
          </div>
        </div>
        <div className="mt-6 max-h-[440px] overflow-auto rounded-3xl border border-[var(--line)]" data-lenis-prevent>
          <table className="w-full min-w-[520px] text-left font-mono text-sm" data-testid="dataset-table">
            <thead className="sticky top-0 bg-[var(--surface)] text-xs uppercase tracking-widest text-[var(--ink-2)]">
              <tr>{["ID", "Model", "Age", "Storage", "Sold"].map((h) => <th key={h} className="px-5 py-4 font-normal">{h}</th>)}</tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id} className="border-t border-[var(--line)] transition-colors hover:bg-white/[0.03]">
                  <td className="px-5 py-3 text-[var(--ink-2)]">{r.id}</td>
                  <td className="px-5 py-3">{r.model}</td>
                  <td className="px-5 py-3">{Math.round(r.age)} mo</td>
                  <td className="px-5 py-3">{r.storage}GB</td>
                  <td className="px-5 py-3 text-[var(--amber)]">{money(r.price)}</td>
                </tr>
              ))}
              {!shown.length && <tr><td colSpan={5} className="px-5 py-8 text-center text-[var(--ink-2)]">No sales loaded</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
