import { Reveal, Eyebrow, SectionTitle } from "../Common";
import { BowlViz } from "../viz/BowlViz";

const NE = `# Method A — closed form (exact)
X = np.column_stack([ones, age, np.log2(gb / 64)])
theta = np.linalg.solve(X.T @ X, X.T @ y)`;

const GD = `# Method B — gradient descent (iterative)
Xs = standardise(X)
for epoch in range(1500):
    err = Xs @ theta - y
    theta -= 0.03 * (2 / m) * Xs.T @ err
theta = unscale(theta)`;

const Panel = ({ color, title, code, points }) => (
  <div className="flex h-full min-w-0 flex-col rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 md:p-8">
    <div className="font-mono text-xs uppercase tracking-widest" style={{ color }}>{title}</div>
    <pre className="mt-5 overflow-x-auto rounded-2xl bg-[var(--bg)] p-5 font-mono text-xs leading-relaxed text-white/90 md:text-sm"><code>{code}</code></pre>
    <ul className="mt-6 space-y-2 text-sm text-[var(--ink-2)]">
      {points.map((p) => <li key={p} className="flex gap-2"><span style={{ color }}>→</span>{p}</li>)}
    </ul>
  </div>
);

export const Methods = () => (
  <section id="math" data-testid="methods-section" className="mx-auto max-w-[1400px] px-5 pb-28 md:px-10 md:pb-40">
    <Reveal><Eyebrow index="01">The math</Eyebrow></Reveal>
    <div className="mt-8 grid gap-6 lg:grid-cols-12">
      <Reveal className="lg:col-span-6"><SectionTitle>Why two methods agree — and why that matters.</SectionTitle></Reveal>
      <Reveal delay={0.1} className="lg:col-span-6 lg:pt-3">
        <p className="text-[var(--ink-2)] md:text-lg">The error of a straight-line formula is a smooth bowl with exactly one bottom. The normal equation jumps straight to it; gradient descent rolls down until it stops. Same bowl, same bottom — so matching coefficients prove the arithmetic is right. A gap means the data is too small, badly scaled or broken, and Parity flags it.</p>
      </Reveal>
    </div>
    <Reveal delay={0.05}><div className="mt-14"><BowlViz /></div></Reveal>
    <div className="mt-4 grid gap-4 md:grid-cols-2">
      <Reveal className="min-w-0"><Panel color="var(--ne)" title="Normal equation" code={NE} points={["One step, no tuning", "Exact minimum of squared error", "Cost grows with features³"]} /></Reveal>
      <Reveal delay={0.08} className="min-w-0"><Panel color="var(--gd)" title="Gradient descent" code={GD} points={["Scales to millions of sales", "Shows its learning curve", "Needs feature scaling + learning rate"]} /></Reveal>
    </div>
    <Reveal delay={0.1}>
      <div className="mt-4 rounded-3xl border border-[var(--line)] p-6 font-mono text-sm text-[var(--ink-2)] md:text-base">
        price = θ₀ + θ₁·<span className="text-white">age_months</span> + θ₂·<span className="text-white">log₂(storage_GB / 64)</span> <span className="text-pink2/80">· condition</span>
        <div className="mt-2 text-xs">Log-storage because each doubling (128→256→512) adds a similar premium — matching the $30–80 per tier gap seen in resale data.</div>
      </div>
    </Reveal>
  </section>
);
