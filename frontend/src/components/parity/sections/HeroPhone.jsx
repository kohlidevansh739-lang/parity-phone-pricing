import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { money } from "@/lib/api";

const Badge = ({ color, label, value, className, delay }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ delay, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    style={{ transform: "translateZ(60px)" }}
    className={`absolute rounded-2xl border border-[var(--line)] bg-[#12141a] px-4 py-3 shadow-2xl ${className}`}
  >
    <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[var(--ink-2)]">
      <span className="h-2 w-2 rounded-full" style={{ background: color }} /> {label}
    </div>
    <div className="mt-1 font-mono text-xl font-semibold" style={{ color }}>{value}</div>
  </motion.div>
);

export const HeroPhone = ({ est }) => {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [14, -14]), { stiffness: 120, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-18, 18]), { stiffness: 120, damping: 18 });
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const ne = est?.normal_equation?.price;
  const gd = est?.gradient_descent?.price;
  const pct = est?.parity?.pct;
  return (
    <div data-testid="hero-phone" onMouseMove={onMove} onMouseLeave={() => { mx.set(0); my.set(0); }} className="relative mx-auto flex h-[520px] w-full max-w-[460px] items-center justify-center sm:h-[600px]" style={{ perspective: 1200 }}>
      <div className="absolute h-[380px] w-[380px] rounded-full bg-pamber/10 blur-[100px]" />
      <motion.div style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }} className="relative">
        <motion.div
          initial={{ opacity: 0, y: 60, rotateZ: -6 }}
          animate={{ opacity: 1, y: 0, rotateZ: -4 }}
          transition={{ duration: 1.2, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="relative h-[460px] w-[230px] rounded-[42px] border border-[#3a3f4d] bg-gradient-to-b from-[#2a2e38] to-[#14161c] p-[9px] shadow-[0_40px_120px_-20px_rgba(245,158,11,0.25)] sm:h-[520px] sm:w-[260px]"
        >
          <div className="relative h-full w-full overflow-hidden rounded-[34px] bg-[#07080a] grid-bg">
            <div className="absolute left-1/2 top-3 h-6 w-24 -translate-x-1/2 rounded-full bg-black" />
            <div className="px-5 pt-14">
              <div className="font-mono text-[11px] uppercase tracking-widest text-[var(--ink-2)]">iPhone · 256GB · 14 mo</div>
              <div className="mt-2 font-display text-4xl font-bold" data-testid="hero-phone-price">{money(ne)}</div>
              <div className="mt-1 font-mono text-[11px] text-[var(--gd)]">● two proofs agree</div>
              <svg viewBox="0 0 200 110" className="mt-6 w-full">
                <path d="M0 15 C60 30, 120 60, 200 95" stroke="#38BDF8" strokeWidth="2" fill="none" />
                <path d="M0 15 C60 30, 120 60, 200 95" stroke="#34D399" strokeWidth="2" strokeDasharray="4 5" fill="none" />
                <circle cx="70" cy="34" r="5" fill="#F59E0B" />
              </svg>
              <div className="mt-6 space-y-2 font-mono text-[11px]">
                {[["Base (new, 64GB)", est?.normal_equation?.theta?.base], ["Per month", est?.normal_equation?.theta?.per_month], ["Per storage ×2", est?.normal_equation?.theta?.per_doubling]].map(([k, v]) => (
                  <div key={k} className="flex justify-between border-b border-[var(--line)] pb-2 text-[var(--ink-2)]">
                    <span>{k}</span><span className="text-white">{typeof v === "number" ? v.toFixed(1) : "—"}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
        <Badge color="var(--ne)" label="Normal eq." value={money(ne)} className="-left-16 top-16 sm:-left-28" delay={1.1} />
        <Badge color="var(--gd)" label="Gradient desc." value={money(gd)} className="-right-14 top-48 sm:-right-28" delay={1.3} />
        <Badge color="var(--amber)" label="Parity Δ" value={typeof pct === "number" ? `${pct.toExponential(1)}%` : "—"} className="-left-10 -bottom-6 sm:-left-20" delay={1.5} />
      </motion.div>
    </div>
  );
};
