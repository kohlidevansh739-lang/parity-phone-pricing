import { motion } from "framer-motion";

export const Logo = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
    <path d="M5 8L16 16L5 24" stroke="#38BDF8" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M27 8L16 16L27 24" stroke="#34D399" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="16" cy="16" r="3.2" fill="#F59E0B" />
  </svg>
);

export const Reveal = ({ children, delay = 0, className = "", y = 28 }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.12 }}
    transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
  >
    {children}
  </motion.div>
);

export const Eyebrow = ({ index, children }) => (
  <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-[var(--ink-2)]">
    <span className="text-[var(--amber)]">{index}</span>
    <span className="h-px w-10 bg-[var(--line)]" />
    <span>{children}</span>
  </div>
);

export const SectionTitle = ({ children, className = "" }) => (
  <h2 className={`font-display text-4xl font-bold leading-[0.95] sm:text-5xl lg:text-6xl ${className}`}>{children}</h2>
);
