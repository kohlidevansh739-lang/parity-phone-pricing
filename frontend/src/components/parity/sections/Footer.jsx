import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "../Common";
import { money } from "@/lib/api";
import { useGo } from "@/lib/nav";

const LINKS = [["top", "Home"], ["lab", "Live lab"], ["toolkit", "Seller & buyer tools"], ["dealroom", "Deal room"], ["math", "How it works"], ["data", "Dataset"], ["roadmap", "Roadmap & FAQ"]];
const draw = { initial: { pathLength: 0 }, whileInView: { pathLength: 1 }, viewport: { once: true, amount: 0.4 } };

const ConvergeMark = () => (
  <svg viewBox="0 0 320 160" className="h-auto w-full max-w-[420px]" aria-hidden="true">
    <motion.path d="M10 20 L160 80 L310 80" stroke="#38BDF8" strokeWidth="3" fill="none" strokeLinecap="round" {...draw} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }} />
    <motion.path d="M10 140 C70 130, 110 90, 160 80" stroke="#34D399" strokeWidth="3" strokeDasharray="6 8" fill="none" strokeLinecap="round" {...draw} transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }} />
    <motion.circle cx="160" cy="80" r="9" fill="#F59E0B" initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: 1.6, type: "spring" }} style={{ originX: "160px", originY: "80px" }} />
  </svg>
);

const ClosingCta = ({ est }) => {
  const go = useGo();
  return (
  <div data-testid="closing-cta" className="grid items-center gap-12 border-b border-[var(--line)] pb-20 lg:grid-cols-12">
    <div className="lg:col-span-7">
      <div className="font-mono text-xs uppercase tracking-[0.25em] text-[var(--amber)]">Before you list, before you buy</div>
      <h2 className="mt-6 font-display text-4xl font-bold leading-[0.95] sm:text-5xl lg:text-7xl">
        Know the number <span className="font-serif-i text-[var(--amber)]">before</span> anyone names theirs.
      </h2>
      <div className="mt-10 flex flex-wrap items-center gap-4">
        <button data-testid="footer-cta-button" onClick={() => go("lab")} className="group flex items-center gap-2 rounded-full bg-[var(--amber)] px-7 py-4 font-semibold text-black transition-transform hover:-translate-y-0.5">
          Price my phone <ArrowUpRight size={18} className="transition-transform group-hover:rotate-45" />
        </button>
        {typeof est?.normal_equation?.price === "number" && (
          <span className="font-mono text-sm text-[var(--ink-2)]" data-testid="footer-live-price">current lab estimate · <span className="text-white">{money(est.normal_equation.price)}</span></span>
        )}
      </div>
    </div>
    <div className="flex justify-center lg:col-span-5 lg:justify-end"><ConvergeMark /></div>
  </div>
  );
};

export const Footer = ({ est }) => {
  const go = useGo();
  return (
  <footer data-testid="footer" className="relative border-t border-[var(--line)] pt-24 md:pt-32">
    <div className="mx-auto max-w-[1400px] px-5 md:px-10">
      <ClosingCta est={est} />
      <div className="flex flex-col justify-between gap-10 pt-14 md:flex-row">
        <div className="max-w-sm">
          <div className="flex items-center gap-2"><Logo /><span className="font-display text-xl font-bold">Parity</span></div>
          <p className="mt-4 text-sm text-[var(--ink-2)]">A fair-price engine for second-hand phones. Built with Python, FastAPI and NumPy.</p>
          <div className="mt-6 flex items-center gap-2 font-mono text-xs text-[var(--ink-2)]" data-testid="footer-status">
            <span className={`pulse-dot h-2 w-2 rounded-full ${est?.parity?.agree ? "bg-[var(--gd)]" : "bg-[var(--amber)]"}`} />
            {est?.parity?.agree ? `Both solvers convergent · ${est?.gradient_descent?.converged_at} epochs` : "Engine connecting…"}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-12 gap-y-3 text-sm">
          {LINKS.map(([id, l]) => (
            <button key={id} data-testid={`footer-link-${id}`} onClick={() => go(id)} className="text-left text-[var(--ink-2)] transition-colors hover:text-white">{l}</button>
          ))}
        </div>
      </div>
      <div className="mt-14 flex flex-col justify-between gap-2 border-t border-[var(--line)] py-6 font-mono text-xs text-[var(--ink-2)] sm:flex-row">
        <span>© 2026 Parity</span><span>Sample sets are illustrative · market data from a public dataset</span>
      </div>
    </div>
  </footer>
  );
};
