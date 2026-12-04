import { lazy, Suspense, useState } from "react";
import { Compass } from "lucide-react";
import { Reveal, Eyebrow, SectionTitle } from "../Common";
import { LabControls } from "../lab/LabControls";
import { LabResults } from "../lab/LabResults";
import { CustomData } from "../lab/CustomData";
import { Tour } from "../lab/Tour";
import { useModels } from "@/hooks/useParity";

const LabCharts = lazy(() => import("../lab/LabCharts").then((m) => ({ default: m.LabCharts })));

const ChartSkeleton = () => <div className="h-[420px] animate-pulse rounded-3xl border border-[var(--line)] bg-[var(--surface)]" />;

export const Lab = ({ s, set, est, error, rows, setRows, rates }) => {
  const [tour, setTour] = useState(false);
  const models = useModels(s.source, s.segment, !!rows);
  return (
    <section id="lab" data-testid="parity-interactive-lab-section" className="relative border-y border-[var(--line)] bg-[#0d0e12] py-28 md:py-36">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <Reveal><Eyebrow index="01">Live lab</Eyebrow></Reveal>
        <div className="mt-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <Reveal><SectionTitle>Price a phone.<br /><span className="font-serif-i text-[var(--ink-2)]">Watch both proofs land.</span></SectionTitle></Reveal>
          <Reveal delay={0.1}>
            <p className="max-w-md text-[var(--ink-2)]">Every change retrains on {rows ? "your" : s.source === "market" ? "3,386 real" : "the sample"} sales in Python, solves the formula twice and compares the answers — in milliseconds.</p>
            <button data-testid="lab-tour-button" onClick={() => setTour(true)} className="group mt-5 flex items-center gap-2 rounded-full border border-[var(--line)] px-5 py-2.5 text-sm transition-colors hover:border-[var(--amber)] hover:text-[var(--amber)]">
              <Compass size={16} className="transition-transform duration-500 group-hover:rotate-180" /> Take the 30-second tour
            </button>
          </Reveal>
        </div>
        {error && <div data-testid="lab-error" className="mt-8 rounded-2xl border border-prose/50 p-4 text-sm text-[var(--rose)]">{error}</div>}
        <div className="mt-14 grid gap-6 lg:grid-cols-12">
          <div className="min-w-0 space-y-6 lg:col-span-4">
            <div className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6">
              {rows && <div className="mb-5 rounded-full bg-pamber/10 px-3 py-1.5 text-center font-mono text-xs text-[var(--amber)]" data-testid="custom-data-active">Training on your {rows.length} sales</div>}
              <LabControls s={s} set={set} customOn={!!rows} models={models} rates={rates} />
            </div>
            <CustomData rows={rows} setRows={setRows} />
          </div>
          <div className="min-w-0 space-y-6 lg:sticky lg:top-24 lg:col-span-8 lg:self-start">
            <LabResults est={est} s={s} customOn={!!rows} />
            <Suspense fallback={<ChartSkeleton />}><LabCharts est={est} s={s} /></Suspense>
          </div>
        </div>
      </div>
      {tour && <Tour onClose={() => setTour(false)} />}
    </section>
  );
};
