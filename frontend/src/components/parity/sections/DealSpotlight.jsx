import { motion } from "framer-motion";
import { Lock, ArrowUpRight } from "lucide-react";
import { Reveal, Eyebrow } from "../Common";
import { useGo } from "@/lib/nav";

const Envelope = ({ side, label, value, color }) => (
  <motion.div
    initial={{ x: side === "l" ? -60 : 60, opacity: 0 }}
    whileInView={{ x: 0, opacity: 1 }}
    viewport={{ once: true, amount: 0.3 }}
    transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
    className="w-full max-w-[220px] rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-5"
  >
    <div className="flex items-center justify-between font-mono text-xs uppercase tracking-widest" style={{ color }}><span>{label}</span><Lock size={14} /></div>
    <div className="mt-4 font-mono text-2xl tracking-[0.3em] text-[var(--ink-2)]">{value}</div>
  </motion.div>
);

export const DealSpotlight = () => {
  const go = useGo();
  return (
    <section data-testid="deal-spotlight" className="border-y border-[var(--line)] bg-[#0d0e12] py-28 md:py-36">
      <div className="mx-auto grid max-w-[1400px] items-center gap-14 px-5 md:px-10 lg:grid-cols-2">
        <div>
          <Reveal><Eyebrow index="03">New · Sealed deal room</Eyebrow></Reveal>
          <Reveal delay={0.05}>
            <h2 className="mt-8 font-display text-4xl font-bold leading-[0.95] sm:text-5xl lg:text-6xl">No more haggling <span className="font-serif-i text-[var(--amber)]">at the meetup.</span></h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-lg text-[var(--ink-2)] md:text-lg">The most common complaint on r/FacebookMarketplace: buyers renegotiate once you've driven out. In a sealed room, seller and buyer each lock a secret price. If they overlap, Parity reveals one fair deal and a Price Pact both sides keep. If they don't, nobody's number is exposed.</p>
            <button data-testid="deal-spotlight-cta" onClick={() => go("dealroom")} className="group mt-8 flex items-center gap-2 rounded-full bg-[var(--amber)] px-7 py-4 font-semibold text-black transition-transform hover:-translate-y-0.5">Open a sealed room <ArrowUpRight size={18} className="transition-transform group-hover:rotate-45" /></button>
          </Reveal>
        </div>
        <div className="flex flex-col items-center gap-4">
          <div className="flex w-full items-center justify-center gap-4">
            <Envelope side="l" label="Seller min" value="•••" color="var(--ne)" />
            <Envelope side="r" label="Buyer max" value="•••" color="var(--gd)" />
          </div>
          <motion.div initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ delay: 0.9, duration: 0.5 }} className="h-12 w-px origin-top bg-[var(--amber)]" />
          <motion.div initial={{ opacity: 0, scale: 0.85 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 1.3, type: "spring", stiffness: 160, damping: 14 }} className="rounded-3xl border border-[var(--gd)] bg-pgd/10 px-8 py-6 text-center">
            <div className="font-mono text-xs uppercase tracking-widest text-[var(--gd)]">Overlap found · deal at</div>
            <div className="mt-2 font-display text-5xl font-bold">$875</div>
            <div className="mt-1 font-mono text-xs text-[var(--ink-2)]">example · price pact issued</div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
