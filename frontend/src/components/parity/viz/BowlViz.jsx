import { useState } from "react";
import { motion } from "framer-motion";
import { Play } from "lucide-react";

const yOf = (x) => 200 - 0.0062 * (x - 200) ** 2;
const gdXs = (() => { const xs = [360]; for (let i = 0; i < 9; i += 1) xs.push(xs[i] - 0.45 * (xs[i] - 200)); return xs; })();
const bowl = Array.from({ length: 41 }, (_, i) => 20 + i * 9).map((x) => `${x},${yOf(x)}`).join(" ");

export const BowlViz = () => {
  const [run, setRun] = useState(0);
  return (
    <div data-testid="bowl-viz" className="relative overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="font-mono text-xs uppercase tracking-widest text-[var(--ink-2)]">The error bowl · J(θ)</div>
        <button data-testid="bowl-replay" onClick={() => setRun((r) => r + 1)} className="flex items-center gap-2 rounded-full border border-[var(--line)] px-4 py-2 font-mono text-xs hover:border-[var(--amber)] hover:text-[var(--amber)]"><Play size={12} /> replay</button>
      </div>
      <svg viewBox="0 0 400 215" className="mx-auto mt-4 w-full max-w-[440px]" key={run}>
        <polyline points={bowl} stroke="#a3b0c2" strokeOpacity="0.5" strokeWidth="2" fill="none" />
        <motion.circle r="9" fill="#38BDF8" initial={{ cx: 50, cy: yOf(50) - 9 }} animate={{ cx: [50, 125, 200], cy: [yOf(50) - 9, 10, 191] }} transition={{ duration: 1.1, delay: 0.4, ease: "easeInOut" }} />
        <motion.circle r="8" fill="#34D399" initial={{ cx: gdXs[0], cy: yOf(gdXs[0]) - 8 }} animate={{ cx: gdXs, cy: gdXs.map((x) => yOf(x) - 8) }} transition={{ duration: 3.2, delay: 0.4, ease: "linear" }} />
        <motion.circle cx="200" cy="190" r="16" fill="none" stroke="#F59E0B" strokeWidth="2" initial={{ scale: 0, opacity: 0 }} animate={{ scale: [0, 1.6, 1], opacity: [0, 1, 1] }} transition={{ delay: 3.6, duration: 0.8 }} style={{ originX: "200px", originY: "190px" }} />
      </svg>
      <div className="mt-3 flex flex-wrap justify-center gap-x-6 gap-y-1 font-mono text-xs">
        <span className="text-[var(--ne)]">● normal eq. · 1 jump</span>
        <span className="text-[var(--gd)]">● grad. descent · {gdXs.length - 1} steps</span>
        <span className="text-[var(--amber)]">◯ same minimum</span>
      </div>
      <p className="mt-2 text-center text-sm text-[var(--ink-2)]">Steps shrink as the slope flattens — that's gradient descent converging onto the exact point the closed form jumped to.</p>
    </div>
  );
};
