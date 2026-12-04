import { forwardRef } from "react";
import { money } from "@/lib/api";

const L = (props) => (
  <svg width="40" height="40" viewBox="0 0 32 32" fill="none" {...props}>
    <path d="M5 8L16 16L5 24" stroke="#38BDF8" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M27 8L16 16L27 24" stroke="#34D399" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="16" cy="16" r="3.2" fill="#F59E0B" />
  </svg>
);

export const ShareCard = forwardRef(({ est, s, label }, ref) => {
  const c = s.currency;
  return (
    <div ref={ref} style={{ width: 1080, height: 1080, background: "#0a0b0e", color: "#f4f6fb", fontFamily: "Switzer, sans-serif", padding: 80, boxSizing: "border-box", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", right: -200, top: -200, width: 700, height: 700, borderRadius: "50%", background: "rgba(245,158,11,0.18)", filter: "blur(120px)" }} />
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}><L /><span style={{ fontFamily: "Clash Grotesk", fontWeight: 800, fontSize: 40 }}>Parity</span></div>
      <div style={{ marginTop: 90, fontFamily: "Geist Mono", fontSize: 26, letterSpacing: 4, color: "#a3b0c2", textTransform: "uppercase" }}>{label} · {s.storage}GB · {s.age} months · battery {s.battery}%</div>
      <div style={{ marginTop: 20, fontFamily: "Clash Grotesk", fontWeight: 700, fontSize: 200, lineHeight: 1, letterSpacing: -6 }}>{money(est?.normal_equation?.price, c)}</div>
      <div style={{ marginTop: 30, fontFamily: "Geist Mono", fontSize: 34 }}>Fair range {money(est?.range?.low, c)} – {money(est?.range?.high, c)}</div>
      <div style={{ marginTop: 70, display: "flex", gap: 24 }}>
        {[["#38BDF8", "Normal equation", est?.normal_equation?.price], ["#34D399", "Gradient descent", est?.gradient_descent?.price]].map(([col, t, v]) => (
          <div key={t} style={{ flex: 1, border: "2px solid #232733", borderLeft: `8px solid ${col}`, borderRadius: 24, padding: 32 }}>
            <div style={{ fontFamily: "Geist Mono", fontSize: 22, color: col, textTransform: "uppercase", letterSpacing: 3 }}>{t}</div>
            <div style={{ fontFamily: "Clash Grotesk", fontWeight: 700, fontSize: 64, marginTop: 10 }}>{money(v, c)}</div>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 80, right: 80, bottom: 70, display: "flex", justifyContent: "space-between", fontFamily: "Geist Mono", fontSize: 24, color: "#a3b0c2" }}>
        <span style={{ color: "#34D399" }}>● Both proofs agree</span><span>List at {money(est?.selling?.list_at, c)}</span>
      </div>
    </div>
  );
});
