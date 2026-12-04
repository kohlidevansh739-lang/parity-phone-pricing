import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { Maximize2, X } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Logo } from "../Common";
import { money, phoneLabel, createReport, snapshot, siteUrl } from "@/lib/api";

const CounterScreen = ({ est, s, label, margin, shop, onClose, qr }) => {
  useEffect(() => {
    window.__lenis?.stop();
    document.body.style.overflow = "hidden";
    const k = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    return () => { window.__lenis?.start(); document.body.style.overflow = ""; window.removeEventListener("keydown", k); };
  }, [onClose]);
  const c = s.currency;
  const fair = est?.normal_equation?.price ?? 0;
  const pay = fair * (1 - margin / 100);
  return createPortal(
    <motion.div data-testid="counter-screen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[80] flex flex-col overflow-y-auto bg-[#07080a] p-6 grid-bg md:p-14">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3"><Logo size={32} /><span className="font-display text-2xl font-bold">{shop || "Parity"}</span></div>
        <button data-testid="counter-close" onClick={onClose} className="flex items-center gap-2 rounded-full border border-[var(--line)] px-4 py-2 text-sm hover:border-white/40"><X size={16} /> Exit</button>
      </div>
      <div className="my-auto py-10">
        <div className="font-mono text-sm uppercase tracking-[0.3em] text-[var(--ink-2)]">{label} · {s.age} months · battery {s.battery}%</div>
        <div className="mt-6 font-mono text-sm uppercase tracking-widest text-[var(--amber)]">We pay you</div>
        <motion.div initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1, duration: 0.8, ease: [0.22, 1, 0.36, 1] }} data-testid="counter-pay" className="font-display text-7xl font-bold leading-none sm:text-8xl lg:text-[12rem]">{money(pay, c)}</motion.div>
        <div className="mt-10 flex flex-wrap items-end gap-6">
        <div className="grid max-w-3xl flex-1 gap-4 sm:grid-cols-3">
          {[["Fair market value", money(fair, c)], ["Fair range", `${money(est?.range?.low, c)}–${money(est?.range?.high, c)}`], ["Our margin", `${margin}%`]].map(([k, v]) => (
            <div key={k} className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5"><div className="font-mono text-xs uppercase tracking-widest text-[var(--ink-2)]">{k}</div><div className="mt-2 font-mono text-xl text-white">{v}</div></div>
          ))}
        </div>
        {qr && (
          <div className="flex items-center gap-4 rounded-2xl bg-white p-4 text-black" data-testid="counter-qr">
            <QRCodeSVG value={qr} size={112} />
            <div className="max-w-[140px] font-mono text-xs">Scan to keep this quote on your phone</div>
          </div>
        )}
        </div>
      </div>
      <div className="font-mono text-xs text-[var(--ink-2)] md:text-sm">Two independent methods agree on the market value · formula {est?.normal_equation?.theta?.base?.toFixed(0)} {est?.normal_equation?.theta?.per_month?.toFixed(1)}×months + {est?.normal_equation?.theta?.per_doubling?.toFixed(1)}×storage step</div>
    </motion.div>,
    document.body,
  );
};

export const ShopCounter = ({ est, s, customOn }) => {
  const [margin, setMargin] = useState(() => Number(localStorage.getItem("parity_margin")) || 25);
  const [shop, setShop] = useState(() => localStorage.getItem("parity_shop") || "");
  const [open, setOpen] = useState(false);
  const [qr, setQr] = useState(null);
  const launch = () => {
    setQr(null);
    setOpen(true);
    createReport({ ...snapshot(est, s, customOn), kind: "quote", amount: est.normal_equation.price * (1 - margin / 100), shop: shop || null, margin })
      .then(({ code }) => setQr(siteUrl(`/r/${code}`)))
      .catch(() => {});
  };
  useEffect(() => { localStorage.setItem("parity_margin", String(margin)); localStorage.setItem("parity_shop", shop); }, [margin, shop]);
  const fair = est?.normal_equation?.price;
  const label = phoneLabel(s, customOn);
  return (
    <div className="grid gap-6 lg:grid-cols-5" data-testid="shop-counter">
      <div className="space-y-6 lg:col-span-2">
        <div>
          <div className="mb-3 font-mono text-xs uppercase tracking-widest text-[var(--ink-2)]">Shop name</div>
          <input data-testid="counter-shop-input" value={shop} maxLength={40} onChange={(e) => setShop(e.target.value)} placeholder="Your shop name" className="w-full rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-sm outline-none focus:border-[var(--amber)]" />
        </div>
        <div>
          <div className="mb-3 flex justify-between font-mono text-xs uppercase tracking-widest text-[var(--ink-2)]"><span>Your margin</span><span className="text-lg text-white" data-testid="counter-margin-value">{margin}%</span></div>
          <input data-testid="counter-margin-slider" type="range" min={10} max={45} value={margin} onChange={(e) => setMargin(Number(e.target.value))} className="parity-range" />
          <p className="mt-2 text-xs text-[var(--ink-2)]">Typical refurbisher margins run 20–35%. Saved on this device.</p>
        </div>
      </div>
      <div className="lg:col-span-3">
        <div className="flex h-full flex-col justify-between gap-6 rounded-3xl border border-[var(--line)] bg-[var(--bg)] p-7 sm:flex-row sm:items-end">
          <div>
            <div className="font-mono text-xs uppercase tracking-widest text-[var(--ink-2)]">Trade-in offer for {label}</div>
            <div className="mt-2 font-display text-5xl font-bold" data-testid="counter-preview-pay">{money(typeof fair === "number" ? fair * (1 - margin / 100) : null, s.currency)}</div>
            <div className="mt-2 font-mono text-xs text-[var(--ink-2)]">market value {money(fair, s.currency)}</div>
          </div>
          <button data-testid="counter-open-button" onClick={launch} disabled={typeof fair !== "number"} className="flex shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--amber)] px-6 py-3 font-semibold text-black disabled:opacity-40"><Maximize2 size={16} /> Open counter screen</button>
        </div>
      </div>
      {open && <CounterScreen est={est} s={s} label={label} margin={margin} shop={shop} qr={qr} onClose={() => setOpen(false)} />}
    </div>
  );
};
