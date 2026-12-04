import { Reveal, Eyebrow, SectionTitle } from "../Common";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";

const NEXT = [
  ["Live sold-listing ingestion", "Pull completed sales automatically so the formula tracks the market week by week."],
  ["Private Google Sheet sync", "Sign in with Google once and keep the formula synced to a private sales sheet, no public link needed."],
  ["Stolen / blacklist check", "Pair a fair price with an IMEI check so buyers know the phone is safe to buy."],
  ["Email & push alerts", "Send price-drop alerts by email or phone notification instead of only when you revisit."],
  ["Shop mode", "Repair shops and refurbishers price trade-ins at the counter and show customers the proof."],
];

const FAQ = [
  ["Is this a real price or a guess?", "It's a learned formula fitted to past sales. Both solvers fit the same data; when they match, the arithmetic is verified. Accuracy then depends on how representative the sales are — which is why you can load your own."],
  ["Where does the data come from?", "Two sources. The iPhone / Galaxy / Pixel sets are illustrative sales shaped to published depreciation rates. 'Real market' is a public dataset of 3,386 used devices from GitHub. You can also import any Google Sheet or CSV link."],
  ["How are battery and currency handled?", "Battery health applies a rule-of-thumb discount (−4% under 90%, −8% under 85%, −18% under 80%). Currencies use live daily exchange rates (open.er-api.com), falling back to fixed approximate rates if the feed is unreachable."],
  ["Why log of storage?", "Going 128→256GB adds roughly the same premium as 256→512GB, so each doubling counts as one step."],
  ["Does my data leave the page?", "Your CSV is sent only to Parity's Python engine to fit the formula. Nothing is stored."],
];

export const Roadmap = () => (
  <section id="roadmap" data-testid="roadmap-section" className="border-t border-[var(--line)] py-28 md:py-40">
    <div className="mx-auto grid max-w-[1400px] gap-16 px-5 md:px-10 lg:grid-cols-2">
      <div>
        <Reveal><Eyebrow index="03">Where it goes next</Eyebrow></Reveal>
        <Reveal delay={0.05}><SectionTitle className="mt-8">Roadmap.</SectionTitle></Reveal>
        <ol className="mt-10">
          {NEXT.map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.05}>
              <li data-testid={`roadmap-item-${i}`} className="group flex gap-6 border-b border-[var(--line)] py-6">
                <span className="font-mono text-sm text-[var(--amber)]">0{i + 1}</span>
                <div>
                  <h3 className="font-display text-xl font-bold transition-transform duration-500 group-hover:translate-x-2">{t}</h3>
                  <p className="mt-2 text-sm text-[var(--ink-2)]">{d}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
      <div>
        <Reveal><Eyebrow index="04">Questions</Eyebrow></Reveal>
        <Reveal delay={0.05}><SectionTitle className="mt-8">FAQ.</SectionTitle></Reveal>
        <Reveal delay={0.1}>
          <Accordion type="single" collapsible className="mt-10" data-testid="faq-accordion">
            {FAQ.map(([q, a], i) => (
              <AccordionItem key={q} value={`f${i}`} className="border-[var(--line)]">
                <AccordionTrigger data-testid={`faq-trigger-${i}`} className="py-6 text-left font-display text-lg hover:no-underline">{q}</AccordionTrigger>
                <AccordionContent className="text-[var(--ink-2)]">{a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </div>
  </section>
);
