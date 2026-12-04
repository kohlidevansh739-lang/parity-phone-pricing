import { Methods } from "@/components/parity/sections/Methods";
import { Dataset } from "@/components/parity/sections/Dataset";
import { Roadmap } from "@/components/parity/sections/Roadmap";

export default function HowPage() {
  return (
    <div className="pt-28 md:pt-36">
      <Methods />
      <Dataset />
      <Roadmap />
    </div>
  );
}
