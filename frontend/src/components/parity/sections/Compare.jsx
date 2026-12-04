import { motion } from "framer-motion";
import { Check, Minus } from "lucide-react";
import { Reveal, Eyebrow, SectionTitle } from "../Common";

const COLS = ["Trade-in quotes", "Marketplace guessing", "Parity"];
const ROWS = [
  ["Shows its formula", [0, 0, 1]],
  ["Uses sold prices, not asking", [0, 0, 1]],
  ["Verifies itself two ways", [0, 0, 1]],
  ["Gives a fair range", [0, 0, 1]],
  ["Scores an offer you received", [0, 0, 1]],
  ["Price can't change after you ship", [0, 1, 1]],
  ["Works on your own data", [0, 0, 1]],
  ["Battery-aware & multi-currency", [0, 0, 1]],
  ["Sealed, blind price agreement", [0, 0, 1]],
];

export const Compare = () => (
  <section data-testid="compare-section" className="mx-auto max-w-[1400px] px-5 py-28 md:px-10 md:py-40">
    <Reveal><Eyebrow index="04">Compared</Eyebrow></Reveal>
    <Reveal delay={0.05}><SectionTitle className="mt-8">Black box vs open book.</SectionTitle></Reveal>
    <Reveal delay={0.1}>
      <div className="mt-14 overflow-x-auto rounded-3xl border border-[var(--line)]">
        <table className="w-full min-w-[640px] text-left">
          <thead>
            <tr className="border-b border-[var(--line)]">
              <th className="p-5 font-mono text-xs font-normal uppercase tracking-widest text-[var(--ink-2)]">Guarantee</th>
              {COLS.map((c, i) => <th key={c} className={`p-5 font-display text-lg ${i === 2 ? "bg-[var(--amber)] text-black" : ""}`}>{c}</th>)}
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([label, vals], r) => (
              <motion.tr key={label} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ delay: r * 0.07, duration: 0.5 }} className="border-b border-[var(--line)] transition-colors last:border-0 hover:bg-white/[0.02]">
                <td className="p-5 text-[var(--ink-2)]">{label}</td>
                {vals.map((v, i) => (
                  <td key={i} className={`p-5 ${i === 2 ? "bg-pamber/10" : ""}`}>
                    {v ? <motion.span className="inline-block" initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.3 + r * 0.07, type: "spring" }}><Check className={i === 2 ? "text-[var(--amber)]" : "text-white"} size={20} /></motion.span> : <Minus className="text-pink2/60" size={20} />}
                  </td>
                ))}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </Reveal>
  </section>
);
