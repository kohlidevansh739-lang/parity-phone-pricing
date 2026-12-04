import { useEffect, useState } from "react";
import Lenis from "lenis";
import { fetchEstimate, fetchModels, fetchRates, applyRates, CURRENCIES } from "@/lib/api";

export const useLenis = () => {
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.9, anchors: false });
    window.__lenis = lenis;
    let id;
    const raf = (t) => { lenis.raf(t); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(id); lenis.destroy(); window.__lenis = null; };
  }, []);
};

export const useRates = () => {
  const [info, setInfo] = useState(null);
  useEffect(() => {
    let live = true;
    fetchRates().then((d) => { if (live) { applyRates(d?.rates); setInfo(d); } }).catch(() => {});
    return () => { live = false; };
  }, []);
  return info;
};

export const useModels = (source, segment, off) => {
  const [models, setModels] = useState([]);
  useEffect(() => {
    if (off) { setModels([]); return undefined; }
    let live = true;
    fetchModels(source, segment).then((m) => { if (live) setModels(m.slice(0, 8)); }).catch(() => { if (live) setModels([]); });
    return () => { live = false; };
  }, [source, segment, off]);
  return models;
};

export const useEstimate = (s, rows) => {
  const [est, setEst] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    let live = true;
    const t = setTimeout(() => {
      const offer = Number(s.offer) / (CURRENCIES[s.currency]?.rate || 1);
      fetchEstimate({ segment: s.segment, source: s.source, model: s.model || null, age: s.age, storage: s.storage, condition: s.condition, battery: s.battery, offer: offer > 0 ? offer : null, rows })
        .then((d) => { if (live) { setEst(d); setError(null); } })
        .catch((e) => { if (live) setError(e?.response?.data?.detail?.toString?.() || "The pricing engine is unreachable right now."); });
    }, 200);
    return () => { live = false; clearTimeout(t); };
  }, [s, rows]);
  return { est, error };
};
