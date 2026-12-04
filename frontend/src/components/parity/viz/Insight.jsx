import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export const InsightTicker = ({ items, testid = "chart-insight" }) => {
  const list = items.filter(Boolean);
  const [i, setI] = useState(0);
  const n = list.length;
  useEffect(() => {
    setI(0);
    if (n < 2) return undefined;
    const t = setInterval(() => setI((x) => (x + 1) % n), 3800);
    return () => clearInterval(t);
  }, [n, list[0]]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!n) return null;
  return (
    <div data-testid={testid} className="mt-5 flex items-center gap-4 border-t border-[var(--line)] pt-4">
      <span className="font-mono text-[11px] text-[var(--amber)]">{String(i + 1).padStart(2, "0")}/{String(n).padStart(2, "0")}</span>
      <div className="relative h-10 flex-1 overflow-hidden sm:h-6">
        <AnimatePresence initial={false}>
          <motion.p key={`${i}-${list[i]}`} className="absolute inset-0 text-sm leading-5 text-white sm:truncate" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -40, opacity: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
            {list[i]}
          </motion.p>
        </AnimatePresence>
      </div>
      <div className="hidden h-0.5 w-20 overflow-hidden rounded-full bg-[var(--line)] sm:block">
        <motion.div key={i} className="h-full bg-[var(--amber)]" initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 3.8, ease: "linear" }} />
      </div>
    </div>
  );
};

export const PulseDot = ({ cx, cy }) => {
  if (typeof cx !== "number" || typeof cy !== "number") return null;
  return (
    <g>
      <circle cx={cx} cy={cy} r="7" fill="#F59E0B" stroke="#0a0b0e" strokeWidth="3" />
      <circle cx={cx} cy={cy} r="7" fill="none" stroke="#F59E0B" strokeWidth="2">
        <animate attributeName="r" from="7" to="22" dur="1.8s" repeatCount="indefinite" />
        <animate attributeName="opacity" from="0.9" to="0" dur="1.8s" repeatCount="indefinite" />
      </circle>
    </g>
  );
};
