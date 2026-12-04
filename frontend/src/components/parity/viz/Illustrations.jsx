import { motion } from "framer-motion";

const loop = (duration, extra = {}) => ({ duration, repeat: Infinity, ease: "easeInOut", ...extra });

export const TwoProofsViz = () => (
  <svg viewBox="0 0 400 220" className="h-full w-full">
    <path d="M30 40 Q200 260 370 40" stroke="#232733" strokeWidth="2" fill="none" />
    <motion.path d="M60 70 L200 150" stroke="#38BDF8" strokeWidth="3" strokeLinecap="round" fill="none" initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1, 0] }} transition={loop(4, { times: [0, 0.2, 0.85, 1] })} />
    {[[340, 72], [292, 112], [252, 136], [224, 146], [208, 149]].map(([x, y], i) => (
      <motion.circle key={i} cx={x} cy={y} r="7" fill="#34D399" initial={{ opacity: 0, scale: 0 }} animate={{ opacity: [0, 1, 1, 0], scale: [0, 1, 1, 0] }} transition={loop(4, { delay: i * 0.3, times: [0, 0.1, 0.8, 1] })} />
    ))}
    <motion.circle cx="200" cy="150" r="10" fill="#F59E0B" animate={{ scale: [1, 1.6, 1], opacity: [0.6, 1, 0.6] }} transition={loop(2)} />
    <text x="60" y="58" fill="#38BDF8" fontFamily="JetBrains Mono" fontSize="12">one jump</text>
    <text x="290" y="58" fill="#34D399" fontFamily="JetBrains Mono" fontSize="12">many steps</text>
    <text x="172" y="190" fill="#F59E0B" fontFamily="JetBrains Mono" fontSize="12">same bottom</text>
  </svg>
);

export const GaugeViz = () => (
  <svg viewBox="0 0 400 220" className="h-full w-full">
    <path d="M70 180 A130 130 0 0 1 150 62" stroke="#F43F5E" strokeWidth="18" fill="none" />
    <path d="M150 62 A130 130 0 0 1 250 62" stroke="#34D399" strokeWidth="18" fill="none" />
    <path d="M250 62 A130 130 0 0 1 330 180" stroke="#F59E0B" strokeWidth="18" fill="none" />
    <motion.g style={{ originX: "200px", originY: "180px" }} animate={{ rotate: [-70, -55, 0, 8, 62, -70] }} transition={loop(6)}>
      <line x1="200" y1="180" x2="200" y2="72" stroke="#f4f6fb" strokeWidth="4" strokeLinecap="round" />
    </motion.g>
    <circle cx="200" cy="180" r="10" fill="#f4f6fb" />
    <text x="60" y="210" fill="#F43F5E" fontFamily="JetBrains Mono" fontSize="12">lowball</text>
    <text x="182" y="40" fill="#34D399" fontFamily="JetBrains Mono" fontSize="12">fair</text>
    <text x="300" y="210" fill="#F59E0B" fontFamily="JetBrains Mono" fontSize="12">markup</text>
  </svg>
);

export const RangeViz = () => (
  <svg viewBox="0 0 400 220" className="h-full w-full">
    <motion.rect x={200} y="40" width={0} height="150" fill="#F59E0B" fillOpacity="0.15" initial={{ x: 200, width: 0 }} animate={{ x: [200, 130, 130, 200], width: [0, 140, 140, 0] }} transition={loop(5)} />
    <path d="M20 190 C120 190, 150 50, 200 50 C250 50, 280 190, 380 190" stroke="#f4f6fb" strokeWidth="3" fill="none" />
    <motion.g animate={{ x: [-60, 50, -20, 0, -60] }} transition={loop(6)}>
      <line x1="200" y1="30" x2="200" y2="195" stroke="#38BDF8" strokeWidth="2" strokeDasharray="4 4" />
      <rect x="168" y="8" width="64" height="24" rx="12" fill="#38BDF8" />
      <text x="181" y="25" fill="#0a0b0e" fontFamily="JetBrains Mono" fontSize="12" fontWeight="700">offer</text>
    </motion.g>
    <text x="134" y="212" fill="#a3b0c2" fontFamily="JetBrains Mono" fontSize="11">walk-away</text>
    <text x="228" y="212" fill="#a3b0c2" fontFamily="JetBrains Mono" fontSize="11">list-at</text>
  </svg>
);

const Tile = ({ label, values, color, delay }) => (
  <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-[var(--line)] bg-[var(--bg)] py-6">
    <div className="font-mono text-xs" style={{ color }}>{label}</div>
    <div className="relative mt-2 h-9 w-full overflow-hidden">
      <motion.div className="absolute inset-x-0" animate={{ y: [0, -36, -72, -36, 0] }} transition={loop(6, { delay })}>
        {values.map((v) => <div key={v} className="flex h-9 items-center justify-center font-display text-2xl font-bold">{v}</div>)}
      </motion.div>
    </div>
  </div>
);

export const FormulaViz = () => (
  <div className="flex h-full w-full flex-col justify-center gap-4 px-6">
    <div className="flex gap-3">
      <Tile label="θ₀ base" values={["$1015", "$1009", "$1021"]} color="#f4f6fb" delay={0} />
      <Tile label="θ₁ /month" values={["−18.3", "−17.9", "−18.6"]} color="#38BDF8" delay={0.3} />
      <Tile label="θ₂ /×2 GB" values={["+72", "+69", "+75"]} color="#34D399" delay={0.6} />
    </div>
    <div className="text-center font-mono text-xs text-[var(--ink-2)]">three numbers · show them to the other person</div>
  </div>
);

export const ClockViz = () => (
  <svg viewBox="0 0 400 220" className="h-full w-full">
    <circle cx="110" cy="110" r="70" stroke="#232733" strokeWidth="6" fill="none" />
    <motion.circle cx="110" cy="110" r="70" stroke="#F43F5E" strokeWidth="6" fill="none" strokeDasharray="440" style={{ rotate: -90, originX: "110px", originY: "110px" }} animate={{ strokeDashoffset: [440, 0] }} transition={loop(6, { ease: "linear" })} />
    <motion.line x1="110" y1="110" x2="110" y2="58" stroke="#f4f6fb" strokeWidth="4" strokeLinecap="round" style={{ originX: "110px", originY: "110px" }} animate={{ rotate: [0, 360] }} transition={loop(6, { ease: "linear" })} />
    <text x="84" y="205" fill="#a3b0c2" fontFamily="JetBrains Mono" fontSize="12">6 months</text>
    <rect x="230" y="40" width="40" height="150" rx="8" fill="#12141a" stroke="#232733" />
    <motion.rect x="234" y={44} width="32" height={142} rx="5" fill="#F59E0B" initial={{ y: 44, height: 142 }} animate={{ y: [44, 90], height: [142, 96] }} transition={loop(6, { ease: "linear" })} />
    <text x="290" y="80" fill="#f4f6fb" fontFamily="Syne" fontSize="22" fontWeight="700">value</text>
    <text x="290" y="104" fill="#F43F5E" fontFamily="JetBrains Mono" fontSize="13">drains daily</text>
  </svg>
);

export const BatteryViz = () => (
  <svg viewBox="0 0 400 220" className="h-full w-full">
    <rect x="60" y="60" width="180" height="100" rx="14" stroke="#f4f6fb" strokeWidth="4" fill="none" />
    <rect x="240" y="92" width="12" height="36" rx="4" fill="#f4f6fb" />
    <motion.rect x="70" y="70" width={160} height="80" rx="8" fill="#34D399" initial={{ width: 160 }} animate={{ width: [160, 125, 160], fill: ["#34D399", "#F43F5E", "#34D399"] }} transition={loop(5)} />
    <motion.text x="290" y="100" fill="#f4f6fb" fontFamily="Syne" fontSize="30" fontWeight="800" animate={{ opacity: [1, 0.4, 1] }} transition={loop(5)}>−18%</motion.text>
    <text x="290" y="126" fill="#a3b0c2" fontFamily="JetBrains Mono" fontSize="12">below 80%</text>
  </svg>
);

export const SheetViz = () => (
  <div className="relative flex h-full w-full items-center justify-center gap-6 px-6">
    <div className="w-1/2 space-y-2">
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.div key={i} className="flex gap-2 rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 py-2 font-mono text-[11px] text-[var(--ink-2)]" animate={{ x: [-30, 0, 0, 60], opacity: [0, 1, 1, 0] }} transition={loop(4, { delay: i * 0.25, times: [0, 0.2, 0.7, 1] })}>
          <span className="text-white">{12 + i * 6}mo</span><span>{[128, 256, 128, 512, 64][i]}GB</span><span className="text-[var(--amber)]">${[520, 575, 455, 480, 300][i]}</span>
        </motion.div>
      ))}
    </div>
    <motion.div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-[var(--amber)] font-mono text-xs text-[var(--amber)]" animate={{ scale: [1, 1.08, 1] }} transition={loop(2)}>formula</motion.div>
  </div>
);
