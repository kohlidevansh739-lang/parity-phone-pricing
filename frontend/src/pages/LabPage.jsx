import { Lab } from "@/components/parity/sections/Lab";
import { Toolkit } from "@/components/parity/sections/Toolkit";

export default function LabPage(props) {
  return (
    <div className="pt-16">
      <Lab {...props} />
      <Toolkit est={props.est} s={props.s} customOn={!!props.rows} />
    </div>
  );
}
