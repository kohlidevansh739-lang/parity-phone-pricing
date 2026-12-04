import { useState } from "react";
import { useLocation } from "react-router-dom";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { Logo } from "../Common";
import { useGo } from "@/lib/nav";

const LINKS = [
  ["top", "Home", "/"],
  ["lab", "Live lab & tools", "/lab"],
  ["dealroom", "Deal room", "/deal-room"],
  ["math", "How it works", "/how-it-works"],
];

export const Nav = () => {
  const [open, setOpen] = useState(false);
  const nav = useGo();
  const { pathname } = useLocation();
  const go = (id) => { setOpen(false); nav(id); };
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[var(--line)] bg-[#0a0b0e]/90 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-5 md:px-10">
        <button data-testid="nav-logo" onClick={() => go("top")} className="flex items-center gap-2.5">
          <Logo />
          <span className="font-display text-xl font-bold">Parity</span>
          <span className="hidden rounded-full border border-[var(--line)] px-2 py-0.5 font-mono text-[11px] text-[var(--ink-2)] sm:inline">v1 · two-proof engine</span>
        </button>
        <div className="hidden items-center gap-7 lg:flex">
          {LINKS.map(([id, label, path]) => (
            <button key={id} data-testid={`nav-link-${id}`} onClick={() => go(id)} className={`relative text-sm transition-colors hover:text-white ${path === pathname ? "text-white" : "text-[var(--ink-2)]"}`}>
              {label}
              {path === pathname && <span className="absolute -bottom-2 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[var(--amber)]" />}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button data-testid="nav-launch-lab-button" onClick={() => go("lab")} className="group hidden items-center gap-1.5 rounded-full bg-[var(--amber)] px-4 py-2 text-sm font-semibold text-black transition-transform hover:-translate-y-0.5 sm:flex">
            Price my phone <ArrowUpRight size={16} className="transition-transform group-hover:rotate-45" />
          </button>
          <button data-testid="nav-mobile-toggle" onClick={() => setOpen(!open)} className="rounded-full border border-[var(--line)] p-2 lg:hidden" aria-label="Menu">
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>
      {open && (
        <div data-testid="nav-mobile-menu" className="border-t border-[var(--line)] bg-[#0a0b0e] px-5 py-4 lg:hidden">
          {LINKS.map(([id, label]) => (
            <button key={id} data-testid={`nav-mobile-link-${id}`} onClick={() => go(id)} className="block w-full py-3 text-left font-display text-2xl">
              {label}
            </button>
          ))}
          <button data-testid="nav-mobile-launch-lab" onClick={() => go("lab")} className="mt-3 w-full rounded-full bg-[var(--amber)] py-3 font-semibold text-black">Price my phone</button>
        </div>
      )}
    </header>
  );
};
