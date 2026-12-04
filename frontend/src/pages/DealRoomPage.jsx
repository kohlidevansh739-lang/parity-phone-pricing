import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ChevronDown, ShieldCheck, EyeOff, Handshake } from "lucide-react";
import { Eyebrow } from "@/components/parity/Common";
import { DealStarter } from "@/components/parity/toolkit/DealStarter";
import { LabControls } from "@/components/parity/lab/LabControls";
import { useModels } from "@/hooks/useParity";
import { money, phoneLabel } from "@/lib/api";

const RULES = [
  [EyeOff, "Nobody sees the other number", "Not the buyer, not the seller. Only whether they overlap."],
  [Handshake, "Overlap = one fair deal", "Parity splits the overlap evenly, so neither side 'wins' the haggle."],
  [ShieldCheck, "Price Pact, before anyone travels", "Both keep a written pact: the price only changes if an undisclosed flaw turns up."],
];

export default function DealRoomPage({ s, set, est, rows, rates }) {
  const [edit, setEdit] = useState(false);
  const customOn = !!rows;
  const models = useModels(s.source, s.segment, customOn);
  return (
    <section data-testid="deal-room-page" className="mx-auto max-w-[1400px] px-5 pb-28 pt-32 md:px-10 md:pt-40">
      <Eyebrow index="01">Sealed deal room</Eyebrow>
      <h1 className="mt-8 max-w-4xl font-display text-4xl font-bold leading-[0.95] sm:text-5xl lg:text-7xl">
        Agree the price <span className="font-serif-i text-[var(--amber)]">blind</span>, before anyone travels.
      </h1>
      <p className="mt-6 max-w-2xl text-[var(--ink-2)] md:text-lg">Sellers on Reddit say the worst part is buyers renegotiating at the meetup. Here, both sides lock a secret price first. If the prices overlap, you get one fair deal and a Price Pact. If they don't, nobody's number is exposed.</p>
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {RULES.map(([Icon, t, d], i) => (
          <motion.div key={t} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.1, duration: 0.6 }} className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6">
            <Icon className="text-[var(--amber)]" size={22} />
            <div className="mt-5 font-display text-xl font-semibold">{t}</div>
            <p className="mt-2 text-sm text-[var(--ink-2)]">{d}</p>
          </motion.div>
        ))}
      </div>
      <div className="mt-12 rounded-3xl border border-[var(--line)] bg-[var(--surface)]" data-testid="deal-room-phone">
        <button data-testid="deal-room-edit-toggle" onClick={() => setEdit(!edit)} className="flex w-full items-center justify-between gap-4 p-6 text-left">
          <div>
            <div className="font-mono text-xs uppercase tracking-widest text-[var(--ink-2)]">Step 1 · The phone being sold</div>
            <div className="mt-2 font-display text-2xl font-semibold">{phoneLabel(s, customOn)} · {s.age} months · battery {s.battery}%</div>
            <div className="mt-1 font-mono text-sm text-[var(--ink-2)]">fair value {money(est?.normal_equation?.price, s.currency)}</div>
          </div>
          <span className="flex shrink-0 items-center gap-2 rounded-full border border-[var(--line)] px-4 py-2 text-sm">{edit ? "Done" : "Change"} <ChevronDown size={16} className={`transition-transform ${edit ? "rotate-180" : ""}`} /></span>
        </button>
        {edit && <div className="border-t border-[var(--line)] p-6"><LabControls s={s} set={set} customOn={customOn} models={models} rates={rates} /></div>}
      </div>
      <div className="mt-6 rounded-[28px] border border-[var(--line)] bg-[var(--surface)] p-5 md:p-8">
        <div className="mb-6 font-mono text-xs uppercase tracking-widest text-[var(--ink-2)]">Step 2 · Open the room and share the buyer link</div>
        <DealStarter est={est} s={s} customOn={customOn} showIntro={false} />
      </div>
      <p className="mt-6 text-sm text-[var(--ink-2)]">Want the full price breakdown first? <Link to="/lab" className="text-[var(--amber)] underline underline-offset-4">Open the live lab</Link>.</p>
    </section>
  );
}
