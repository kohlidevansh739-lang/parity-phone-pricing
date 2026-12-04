import { useEffect, useRef, useState } from "react";
import { animate, useInView } from "framer-motion";
import { Reveal, Eyebrow, SectionTitle } from "../Common";

const CountUp = ({ text }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const nums = text.match(/[\d.]+/g) || [];
  const [vals, setVals] = useState(nums.map(() => 0));
  useEffect(() => {
    if (!inView) return undefined;
    const c = animate(0, 1, { duration: 1.6, ease: [0.22, 1, 0.36, 1], onUpdate: (p) => setVals(nums.map((n) => (Number(n) * p).toFixed(n.includes(".") ? 1 : 0))) });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);
  let k = 0;
  return <span ref={ref}>{inView ? text.replace(/[\d.]+/g, () => vals[k++]) : text}</span>;
};

const STATS = [
  { v: "20–60%", l: "How much some trade-in quotes are cut after the phone is inspected.", src: "numerama.com · inventiva.co.in", url: "https://www.numerama.com/tech/1855592-pourquoi-il-faut-se-mefier-des-sites-qui-reprennent-votre-smartphone-contre-de-largent.html" },
  { v: "48.7%", l: "Average first-year value loss of an iPhone — vs ~60–64% for Samsung and Pixel.", src: "compareandrecycle.co.uk", url: "https://www.compareandrecycle.co.uk/blog/annual-phone-depreciation-report" },
  { v: "20–40%", l: "Extra money peer-to-peer sellers typically get vs instant-quote buyback.", src: "andoveranalytics.co", url: "https://andoveranalytics.co/blog/trade-in-vs-selling-your-phone-yourself" },
];

export const Problem = () => (
  <section id="problem" data-testid="problem-section" className="mx-auto max-w-[1400px] px-5 py-28 md:px-10 md:py-40">
    <Reveal><Eyebrow index="01">The problem</Eyebrow></Reveal>
    <div className="mt-8 grid gap-10 lg:grid-cols-12">
      <Reveal className="lg:col-span-7">
        <SectionTitle>Everyone asks <span className="font-serif-i text-[var(--ink-2)]">"what's it worth?"</span> Nobody shows the working.</SectionTitle>
      </Reveal>
      <Reveal delay={0.1} className="lg:col-span-5 lg:pt-4">
        <p className="text-base text-[var(--ink-2)] md:text-lg">
          On Reddit's r/FacebookMarketplace and r/Flipping the advice repeats: ignore asking prices, check what phones actually <em className="text-white">sold</em> for. Trade-in sites hide their deductions, marketplaces are full of lowballers, and buyers have no way to tell a fair listing from a markup.
        </p>
      </Reveal>
    </div>
    <div className="mt-16 grid grid-cols-1 gap-4 md:grid-cols-12">
      <Reveal className="md:col-span-5 md:row-span-2">
        <figure className="group relative h-full min-h-[360px] overflow-hidden rounded-3xl border border-[var(--line)]">
          <img src="/img/inspect.webp" loading="lazy" decoding="async" width="1100" height="733" alt="Technician inspecting a used phone screen" className="absolute inset-0 h-full w-full object-cover grayscale transition-all duration-700 group-hover:scale-105 group-hover:grayscale-0" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
          <figcaption className="absolute bottom-0 p-6">
            <div className="font-mono text-xs uppercase tracking-widest text-[var(--amber)]">The information gap</div>
            <p className="mt-2 font-display text-2xl font-bold">The buyer's inspector knows the formula. You don't.</p>
          </figcaption>
        </figure>
      </Reveal>
      {STATS.map((s, i) => (
        <Reveal key={s.v} delay={i * 0.08} className={i === 0 ? "md:col-span-7" : "md:col-span-7 lg:col-span-7"}>
          <a href={s.url} target="_blank" rel="noreferrer" data-testid={`problem-stat-${i}`} className="group flex h-full flex-col justify-between gap-6 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-7 transition-colors hover:border-pamber/50 sm:flex-row sm:items-end">
            <div className="font-display text-6xl font-extrabold text-white md:text-7xl"><CountUp text={s.v} /></div>
            <div className="max-w-xs">
              <p className="text-[var(--ink-2)]">{s.l}</p>
              <p className="mt-3 font-mono text-[11px] uppercase tracking-widest text-[var(--ink-2)] group-hover:text-[var(--amber)]">Source · {s.src} ↗</p>
            </div>
          </a>
        </Reveal>
      )).slice(0, 2)}
      <Reveal delay={0.16} className="md:col-span-12">
        <a href={STATS[2].url} target="_blank" rel="noreferrer" data-testid="problem-stat-2" className="group flex flex-col justify-between gap-6 rounded-3xl border border-[var(--line)] bg-[var(--amber)] p-7 text-black sm:flex-row sm:items-end">
          <div className="font-display text-6xl font-extrabold md:text-7xl"><CountUp text={STATS[2].v} /></div>
          <div className="max-w-md">
            <p className="font-medium">{STATS[2].l} Knowing the fair number is what lets you sell privately with confidence.</p>
            <p className="mt-3 font-mono text-[11px] uppercase tracking-widest">Source · {STATS[2].src} ↗</p>
          </div>
        </a>
      </Reveal>
    </div>
  </section>
);
