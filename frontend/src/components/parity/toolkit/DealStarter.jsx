import { useState } from "react";
import { motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { Lock, Copy, Loader2, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { createDeal, snapshot, siteUrl, money } from "@/lib/api";

const STEPS = ["Open a room for the phone priced in the lab", "Send the buyer link, keep the seller link", "Each side seals a price — nobody sees the other's", "Overlap? Parity reveals one fair deal + a Price Pact"];

const LinkRow = ({ label, url, testid, accent }) => (
  <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
    <div className="font-mono text-xs uppercase tracking-widest" style={{ color: accent }}>{label}</div>
    <div className="mt-2 flex items-center gap-2">
      <code data-testid={testid} className="min-w-0 flex-1 truncate font-mono text-xs text-[var(--ink-2)]">{url}</code>
      <button data-testid={`${testid}-copy`} onClick={() => navigator.clipboard?.writeText(url).then(() => toast.success("Link copied"), () => toast.error("Could not copy"))} className="rounded-full border border-[var(--line)] p-2 hover:border-[var(--amber)]" aria-label="Copy link"><Copy size={14} /></button>
      <a href={url} target="_blank" rel="noreferrer" data-testid={`${testid}-open`} className="rounded-full border border-[var(--line)] p-2 hover:border-[var(--amber)]" aria-label="Open link"><ExternalLink size={14} /></a>
    </div>
  </div>
);

export const DealStarter = ({ est, s, customOn, showIntro = true }) => {
  const [room, setRoom] = useState(null);
  const [busy, setBusy] = useState(false);
  const snap = snapshot(est, s, customOn);
  const open = () => {
    setBusy(true);
    createDeal(snap).then(setRoom).catch(() => toast.error("Could not open a room")).finally(() => setBusy(false));
  };
  const seller = room && siteUrl(`/deal/${room.code}?k=${room.seller_key}`);
  const buyer = room && siteUrl(`/deal/${room.code}?k=${room.buyer_key}`);
  return (
    <div className={`grid gap-6 ${showIntro ? "lg:grid-cols-5" : ""}`} data-testid="deal-starter">
      {showIntro && (
      <div className="lg:col-span-2">
        <div className="font-mono text-xs uppercase tracking-widest text-[var(--amber)]">New · ends meetup haggling</div>
        <h3 className="mt-3 font-display text-3xl font-bold">Sealed deal room</h3>
        <p className="mt-2 text-sm text-[var(--ink-2)]">The #1 complaint from sellers: buyers renegotiate at the meetup. Agree the price blind, before anyone travels.</p>
        <ol className="mt-6 space-y-3">
          {STEPS.map((t, i) => (
            <motion.li key={t} initial={{ opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="flex gap-3 text-sm">
              <span className="font-mono text-[var(--amber)]">0{i + 1}</span><span>{t}</span>
            </motion.li>
          ))}
        </ol>
      </div>
      )}
      <div className={showIntro ? "lg:col-span-3" : ""}>
        {!room ? (
          <div className="flex h-full flex-col justify-between gap-6 rounded-3xl border border-[var(--line)] bg-[var(--bg)] p-7">
            <div>
              <div className="font-display text-2xl font-semibold">{snap.label}</div>
              <div className="mt-1 font-mono text-sm text-[var(--ink-2)]">fair {money(snap.fair, s.currency)} · band {money(snap.low, s.currency)}–{money(snap.high, s.currency)}</div>
            </div>
            <button data-testid="deal-create-button" onClick={open} disabled={busy || typeof snap.fair !== "number"} className="flex w-fit items-center gap-2 rounded-full bg-[var(--amber)] px-6 py-3 font-semibold text-black disabled:opacity-40">{busy ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />} Open a sealed room</button>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="grid gap-4 sm:grid-cols-[1fr_auto]" data-testid="deal-links">
            <div className="min-w-0 space-y-3">
              <LinkRow label="Your seller link — keep it" url={seller} testid="deal-seller-link" accent="var(--ne)" />
              <LinkRow label="Buyer link — send this" url={buyer} testid="deal-buyer-link" accent="var(--gd)" />
            </div>
            <div className="flex flex-col items-center justify-center rounded-2xl bg-white p-4" data-testid="deal-buyer-qr">
              <QRCodeSVG value={buyer} size={132} bgColor="#ffffff" fgColor="#0a0b0e" />
              <span className="mt-2 font-mono text-[11px] text-black">buyer scans</span>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
