import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { PenLine, ClipboardCheck, BellRing, Store, Lock, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Reveal, Eyebrow, SectionTitle } from "../Common";
import { ListingWriter } from "../toolkit/ListingWriter";
import { BuyerChecklist } from "../toolkit/BuyerChecklist";
import { PriceWatch } from "../toolkit/PriceWatch";
import { ShopCounter } from "../toolkit/ShopCounter";
import { listWatches } from "@/lib/api";

const TABS = [
  ["sell", "Write my listing", PenLine, "For sellers"],
  ["buy", "Inspect & offer", ClipboardCheck, "For buyers"],
  ["watch", "Price-drop alerts", BellRing, "For holders"],
  ["shop", "Counter mode", Store, "For shops"],
];

const useWatches = () => {
  const [watches, setWatches] = useState([]);
  const warned = useRef(false);
  useEffect(() => {
    let live = true;
    listWatches().then((l) => {
      if (!live) return;
      setWatches(l);
      const hit = l.filter((w) => w.crossed);
      if (hit.length && !warned.current) {
        warned.current = true;
        toast.warning(`${hit[0].label} dropped into a lower price band`, { description: hit.length > 1 ? `+${hit.length - 1} more watched phones` : "Open price-drop alerts to see details" });
      }
    }).catch(() => {});
    return () => { live = false; };
  }, []);
  return [watches, setWatches];
};

export const Toolkit = ({ est, s, customOn }) => {
  const [tab, setTab] = useState("sell");
  const [watches, setWatches] = useWatches();
  const props = { est, s, customOn };
  return (
    <section id="toolkit" data-testid="toolkit-section" className="mx-auto max-w-[1400px] px-5 py-28 md:px-10 md:py-36">
      <Reveal><Eyebrow index="02">Toolkit</Eyebrow></Reveal>
      <div className="mt-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <Reveal><SectionTitle>Now use the number.<br /><span className="font-serif-i text-[var(--ink-2)]">Sell, buy, hold or trade.</span></SectionTitle></Reveal>
        <Reveal delay={0.1}><p className="max-w-md text-[var(--ink-2)]">Four tools that run on the phone you just priced above — change it there and everything here updates.</p></Reveal>
      </div>
      <Reveal delay={0.1}>
        <div className="mt-12 grid grid-cols-2 gap-2 lg:grid-cols-4" role="tablist">
          {TABS.map(([id, label, Icon, who]) => (
            <button key={id} role="tab" aria-selected={tab === id} data-testid={`toolkit-tab-${id}`} onClick={() => setTab(id)} className={`relative overflow-hidden rounded-2xl border p-4 text-left transition-colors md:p-5 ${tab === id ? "border-[var(--amber)]" : "border-[var(--line)] hover:border-white/30"}`}>
              {tab === id && <motion.span layoutId="toolkit-active" className="absolute inset-0 bg-pamber/10" transition={{ type: "spring", stiffness: 300, damping: 30 }} />}
              <span className="relative flex items-center justify-between">
                <Icon size={20} className={tab === id ? "text-[var(--amber)]" : "text-[var(--ink-2)]"} />
                {id === "watch" && watches.length > 0 && <span className="rounded-full bg-[var(--amber)] px-2 font-mono text-xs text-black" data-testid="toolkit-watch-count">{watches.length}</span>}
              </span>
              <span className="relative mt-4 block font-display text-base font-semibold md:text-lg">{label}</span>
              <span className="relative mt-1 block font-mono text-xs text-[var(--ink-2)]">{who}</span>
            </button>
          ))}
        </div>
      </Reveal>
      <div className="mt-6 rounded-[28px] border border-[var(--line)] bg-[var(--surface)] p-5 md:p-8">
        <motion.div key={tab} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
          {tab === "sell" && <ListingWriter {...props} />}
          {tab === "buy" && <BuyerChecklist {...props} />}
          {tab === "watch" && <PriceWatch {...props} watches={watches} setWatches={setWatches} />}
          {tab === "shop" && <ShopCounter {...props} />}
        </motion.div>
      </div>
      <Link to="/deal-room" data-testid="toolkit-deal-room-link" className="group mt-4 flex items-center justify-between gap-4 rounded-2xl border border-dashed border-[var(--line)] p-5 transition-colors hover:border-[var(--amber)]">
        <span className="flex items-center gap-3"><Lock size={18} className="text-[var(--amber)]" /><span><span className="font-display font-semibold">Selling to someone specific?</span> <span className="text-sm text-[var(--ink-2)]">Agree the price blind in a sealed deal room.</span></span></span>
        <ArrowUpRight size={18} className="shrink-0 transition-transform group-hover:rotate-45" />
      </Link>
    </section>
  );
};
