import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { scrollTo } from "@/lib/api";

const ROUTE = { top: "/", problem: "/", usps: "/", compare: "/", lab: "/lab", toolkit: "/lab", dealroom: "/deal-room", math: "/how-it-works", data: "/how-it-works", roadmap: "/how-it-works" };
const PAGE_TOPS = ["top", "lab", "math", "dealroom"];

export const useGo = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return (id) => {
    const route = ROUTE[id] || "/";
    if (route === pathname) { if (id === "dealroom" || id === "top") window.__lenis?.scrollTo(0); else scrollTo(id); }
    else navigate(PAGE_TOPS.includes(id) ? route : `${route}#${id}`);
  };
};

export const ScrollManager = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    window.__lenis?.scrollTo(0, { immediate: true, force: true });
    if (!window.__lenis) window.scrollTo(0, 0);
    if (!hash) return undefined;
    const t = setTimeout(() => scrollTo(hash.slice(1)), 350);
    return () => clearTimeout(t);
  }, [pathname, hash]);
  return null;
};
