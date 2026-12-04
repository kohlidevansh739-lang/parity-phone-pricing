import { Hero } from "@/components/parity/sections/Hero";
import { Marquee } from "@/components/parity/sections/Marquee";
import { Problem } from "@/components/parity/sections/Problem";
import { UspDeck } from "@/components/parity/sections/UspDeck";
import { Compare } from "@/components/parity/sections/Compare";
import { DealSpotlight } from "@/components/parity/sections/DealSpotlight";

export default function Home({ est }) {
  return (
    <>
      <Hero est={est} />
      <Marquee />
      <Problem />
      <UspDeck />
      <DealSpotlight />
      <Compare />
    </>
  );
}
