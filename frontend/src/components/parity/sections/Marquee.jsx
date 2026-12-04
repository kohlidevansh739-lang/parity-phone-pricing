const WORDS = ["Sold prices, not asking prices", "Closed-form least squares", "Gradient descent", "Lowball detector", "Fair price band", "Sell-timing clock", "Bring your own sales", "Open formula"];

export const Marquee = () => (
  <div data-testid="editorial-marquee" className="relative mt-16 overflow-hidden border-y border-[var(--line)] bg-[var(--surface)] py-6">
    <div className="marquee-track flex w-max">
      {[0, 1].map((k) => (
        <div key={k} className="flex shrink-0 items-center" aria-hidden={k === 1}>
          {WORDS.map((w) => (
            <span key={w} className="flex items-center font-display text-3xl font-bold text-white/85 md:text-5xl">
              <span className="px-8">{w}</span>
              <svg width="22" height="22" viewBox="0 0 32 32"><circle cx="16" cy="16" r="6" fill="#F59E0B" /></svg>
            </span>
          ))}
        </div>
      ))}
    </div>
  </div>
);
