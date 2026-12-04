import { useMemo, useState } from "react";
import { CURRENCIES, money } from "@/lib/api";
import { ResponsiveContainer, ComposedChart, Area, Line, XAxis, YAxis, Tooltip, CartesianGrid, ScatterChart, Scatter, ZAxis, AreaChart, ReferenceDot, ReferenceLine } from "recharts";
import { InsightTicker, PulseDot } from "../viz/Insight";

const TABS = [["curve", "Depreciation curve"], ["loss", "GD convergence"], ["scatter", "Training sales"]];
const axis = { stroke: "#a3b0c2", fontSize: 11, fontFamily: "Geist Mono" };
const tip = { contentStyle: { background: "#12141a", border: "1px solid #232733", borderRadius: 12, fontFamily: "Geist Mono", fontSize: 12 }, labelStyle: { color: "#a3b0c2" } };
const lbl = (value, fill = "#F59E0B") => ({ value, fill, fontSize: 11, fontFamily: "Geist Mono", position: "insideTopRight" });

const insightsFor = (tab, est, s, lossFirst) => {
  const t = est?.normal_equation?.theta;
  const c = s.currency;
  if (!est) return [];
  if (tab === "curve") return [
    `Your phone: ${money(est.normal_equation.price, c)} at ${s.age} months — the pulsing dot`,
    t && `Every month costs about ${money(Math.abs(t.per_month), c)} — that's the slope`,
    t && `Each storage doubling adds ${money(t.per_doubling, c)} — the whole line shifts up`,
    `Amber band = where 80% of fair sales land: ${money(est.range.low, c)}–${money(est.range.high, c)}`,
    "Blue and dashed green overlap — two methods, one line",
  ];
  if (tab === "loss") return [
    lossFirst && `Epoch 0: error starts at ${Math.round(lossFirst).toLocaleString()} (all weights = 0)`,
    `Each step follows the slope downhill at learning rate ${est.gradient_descent.learning_rate}`,
    `Settled by epoch ${est.gradient_descent.converged_at} — the dashed marker`,
    `Final typical miss ≈ ${money(est.range.sigma, c)} per sale — the noise no formula removes`,
  ];
  return [
    `${est.n.toLocaleString()} sales trained on · bigger bubble = more storage`,
    "Dots slope down to the right — older phones sell for less",
    `R² ${est.range.r2}: age + storage explain ${Math.round(est.range.r2 * 100)}% of price differences`,
    "Your phone is the pulsing amber dot",
  ];
};

export const LabCharts = ({ est, s }) => {
  const [tab, setTab] = useState("curve");
  const k = (CURRENCIES[s.currency] || CURRENCIES.USD).rate;
  const curve = useMemo(() => (Array.isArray(est?.curve) ? est.curve : []).map((c) => ({ age: c.age, ne: Math.round(c.ne * k), gd: Math.round(c.gd * k), band: (c.band || []).map((b) => Math.round(b * k)) })), [est, k]);
  const loss = Array.isArray(est?.loss) ? est.loss : [];
  const scatter = useMemo(() => (Array.isArray(est?.scatter) ? est.scatter : []).map((p) => ({ ...p, price: Math.round(p.price * k) })), [est, k]);
  const you = est?.normal_equation?.price != null ? Math.round(est.normal_equation.price * k) : null;
  const convEpoch = loss.find((l) => l.epoch >= (est?.gradient_descent?.converged_at ?? Infinity))?.epoch;
  const insights = insightsFor(tab, est, s, loss[0]?.mse);
  return (
    <div className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5 md:p-7" data-testid="lab-charts">
      <div className="mb-6 flex flex-wrap gap-2">
        {TABS.map(([id, l]) => (
          <button key={id} data-testid={`chart-tab-${id}`} onClick={() => setTab(id)} className={`rounded-full px-4 py-2 font-mono text-xs transition-colors ${tab === id ? "bg-white text-black" : "border border-[var(--line)] text-[var(--ink-2)] hover:text-white"}`}>{l}</button>
        ))}
      </div>
      <div className="h-[250px] w-full sm:h-[300px]">
        <ResponsiveContainer>
          {tab === "curve" ? (
            <ComposedChart data={curve} margin={{ left: -4, right: 10, top: 10 }}>
              <CartesianGrid stroke="#232733" strokeDasharray="3 3" />
              <XAxis dataKey="age" type="number" domain={[0, 48]} {...axis} unit="mo" />
              <YAxis {...axis} />
              <Tooltip {...tip} />
              <Area dataKey="band" stroke="none" fill="#F59E0B" fillOpacity={0.12} name="fair band" animationDuration={1200} />
              <Line dataKey="ne" stroke="#38BDF8" strokeWidth={2.5} dot={false} name="normal eq." animationDuration={1400} />
              <Line dataKey="gd" stroke="#34D399" strokeWidth={2} strokeDasharray="5 6" dot={false} name="gradient desc." animationDuration={1800} />
              <ReferenceLine x={s.age} stroke="#F59E0B" strokeDasharray="3 4" label={lbl("you")} />
              {you != null && <ReferenceDot x={s.age} y={you} shape={PulseDot} />}
            </ComposedChart>
          ) : tab === "loss" ? (
            <AreaChart data={loss} margin={{ left: 10, right: 10, top: 10 }}>
              <CartesianGrid stroke="#232733" strokeDasharray="3 3" />
              <XAxis dataKey="epoch" {...axis} />
              <YAxis {...axis} scale="log" domain={["auto", "auto"]} allowDataOverflow />
              <Tooltip {...tip} />
              <Area dataKey="mse" stroke="#34D399" fill="#34D399" fillOpacity={0.15} strokeWidth={2} name="MSE" animationDuration={2000} />
              {convEpoch != null && <ReferenceLine x={convEpoch} stroke="#F59E0B" strokeDasharray="3 4" label={lbl("converged")} />}
            </AreaChart>
          ) : (
            <ScatterChart margin={{ left: -4, right: 10, top: 10 }}>
              <CartesianGrid stroke="#232733" strokeDasharray="3 3" />
              <XAxis dataKey="age" type="number" {...axis} unit="mo" />
              <YAxis dataKey="price" type="number" {...axis} />
              <ZAxis dataKey="storage" range={[30, 220]} />
              <Tooltip {...tip} />
              <Scatter data={scatter} fill="#38BDF8" fillOpacity={0.55} name="sales" animationDuration={1200} />
              {you != null && <ReferenceDot x={s.age} y={you} shape={PulseDot} />}
            </ScatterChart>
          )}
        </ResponsiveContainer>
      </div>
      <InsightTicker items={insights} />
    </div>
  );
};
