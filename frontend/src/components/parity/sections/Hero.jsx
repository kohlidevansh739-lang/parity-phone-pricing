import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, Sigma } from "lucide-react";
import { HeroPhone } from "./HeroPhone";
import { useGo } from "@/lib/nav";

const LINES = ["Two proofs.", "One honest", "price."];

const MaskLine = ({ children, i, accent }) => (
  <span className="block overflow-hidden pb-2">
    <motion.span
      className={`block ${accent ? "font-serif-i pr-4 text-[var(--amber)]" : ""}`}
      initial={{ y: "110%" }}
      animate={{ y: "0%" }}
      transition={{ duration: 1, delay: 0.15 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.span>
  </span>
);

export const Hero = ({ est }) => {
  const go = useGo();
  const { scrollY } = useScroll();
  const yPhone = useTransform(scrollY, [0, 800], [0, -120]);
  const yText = useTransform(scrollY, [0, 800], [0, 60]);
  return (
    <section id="top" data-testid="hero-section" className="relative overflow-hidden pt-28 md:pt-32">
      <div className="pointer-events-none absolute inset-0 grid-bg [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
      <div className="relative mx-auto grid max-w-[1400px] items-center gap-10 px-5 md:px-10 lg:grid-cols-12">
        <motion.div style={{ y: yText }} className="lg:col-span-7">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }} className="mb-8 inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 font-mono text-xs text-[var(--ink-2)]">
            <span className="pulse-dot h-2 w-2 rounded-full bg-[var(--gd)]" /> Used-phone fair value engine
          </motion.div>
          <h1 className="font-display text-[3.4rem] font-extrabold leading-[0.88] sm:text-7xl lg:text-[7.2rem]">
            {LINES.map((l, i) => <MaskLine key={l} i={i} accent={i === 2}>{l}</MaskLine>)}
          </h1>
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.8 }} className="mt-8 max-w-xl text-base text-[var(--ink-2)] md:text-lg">
            Parity learns how phones lose value from real past sales — age and storage in, fair price out. It solves the formula two independent ways, compares them, and only calls a price fair when both agree.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85, duration: 0.8 }} className="mt-10 flex flex-wrap gap-3">
            <button data-testid="hero-cta-calculate" onClick={() => go("lab")} className="group flex items-center gap-2 rounded-full bg-[var(--amber)] px-7 py-4 font-semibold text-black transition-transform hover:-translate-y-0.5">
              Price my phone <ArrowDown size={18} className="transition-transform group-hover:translate-y-1" />
            </button>
            <button data-testid="hero-cta-inspect-math" onClick={() => go("math")} className="flex items-center gap-2 rounded-full border border-[var(--line)] px-7 py-4 font-semibold transition-colors hover:border-white/40">
              <Sigma size={18} /> See the open formula
            </button>
          </motion.div>
          <motion.dl initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }} className="mt-14 grid max-w-lg grid-cols-3 gap-6 border-t border-[var(--line)] pt-6">
            {[["2", "independent solvers"], ["±1.28σ", "fair price band"], ["0", "hidden deductions"]].map(([v, l]) => (
              <div key={l}><dt className="font-mono text-2xl text-white">{v}</dt><dd className="mt-1 text-xs text-[var(--ink-2)]">{l}</dd></div>
            ))}
          </motion.dl>
        </motion.div>
        <motion.div style={{ y: yPhone }} className="lg:col-span-5">
          <HeroPhone est={est} />
        </motion.div>
      </div>
    </section>
  );
};
