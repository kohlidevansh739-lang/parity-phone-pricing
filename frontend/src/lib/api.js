import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const fetchEstimate = (body) => axios.post(`${API}/estimate`, body).then((r) => r.data);
export const fetchDataset = (segment) =>
  axios.get(`${API}/dataset/${segment}`).then((r) => (Array.isArray(r.data) ? r.data : []));
export const fetchModels = (source, segment) =>
  axios.get(`${API}/models`, { params: { source, segment } }).then((r) => (Array.isArray(r.data) ? r.data : []));
export const fetchRates = () => axios.get(`${API}/rates`).then((r) => r.data);
export const importCsv = (url) => axios.post(`${API}/import`, { url }).then((r) => r.data);

export const clientId = () => {
  let id = localStorage.getItem("parity_client_id");
  if (!id) {
    id = (crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`).replace(/[^a-zA-Z0-9-]/g, "");
    localStorage.setItem("parity_client_id", id);
  }
  return id;
};
export const listWatches = () => axios.get(`${API}/watches`, { params: { client_id: clientId() } }).then((r) => (Array.isArray(r.data) ? r.data : []));
export const addWatch = (body) => axios.post(`${API}/watches`, { ...body, client_id: clientId() }).then((r) => r.data);
export const removeWatch = (id) => axios.delete(`${API}/watches/${id}`, { params: { client_id: clientId() } });

const FAMILY = { iphone: "iPhone", samsung: "Galaxy", pixel: "Pixel" };
export const phoneLabel = (s, customOn) => {
  const name = customOn ? "My phone" : s.model || (s.source === "market" ? "Phone" : FAMILY[s.segment]);
  return `${name} ${s.storage === 1024 ? "1TB" : `${s.storage}GB`}`;
};

export const snapshot = (est, s, customOn) => ({
  label: phoneLabel(s, customOn), currency: s.currency, rate: CURRENCIES[s.currency]?.rate || 1,
  fair: est?.normal_equation?.price, low: est?.range?.low ?? 0, high: est?.range?.high,
  age: s.age, battery: s.battery, condition: s.condition,
});
export const moneyAt = (v, cur, rate) => (typeof v === "number" ? new Intl.NumberFormat((CURRENCIES[cur] || CURRENCIES.USD).locale, { style: "currency", currency: cur, maximumFractionDigits: 0 }).format(v * rate) : "—");
export const createReport = (body) => axios.post(`${API}/reports`, body).then((r) => r.data);
export const getReport = (code) => axios.get(`${API}/reports/${code}`).then((r) => r.data);
export const createDeal = (body) => axios.post(`${API}/deals`, body).then((r) => r.data);
export const getDeal = (code, k) => axios.get(`${API}/deals/${code}`, { params: { k } }).then((r) => r.data);
export const sendOffer = (code, k, amount) => axios.post(`${API}/deals/${code}/offer`, { k, amount }).then((r) => r.data);
export const siteUrl = (path) => `${window.location.origin}${path}`;

export const CURRENCIES = {
  USD: { rate: 1, locale: "en-US" },
  EUR: { rate: 0.92, locale: "de-DE" },
  GBP: { rate: 0.79, locale: "en-GB" },
  INR: { rate: 84, locale: "en-IN" },
};

export const applyRates = (rates) => {
  Object.entries(rates || {}).forEach(([k, v]) => {
    if (CURRENCIES[k] && typeof v === "number" && v > 0) CURRENCIES[k].rate = v;
  });
};

export const money = (v, cur = "USD") => {
  if (typeof v !== "number") return "—";
  const c = CURRENCIES[cur] || CURRENCIES.USD;
  return new Intl.NumberFormat(c.locale, { style: "currency", currency: cur, maximumFractionDigits: 0 }).format(v * c.rate);
};

export const scrollTo = (id, offset = -72) => {
  const el = typeof id === "string" ? document.getElementById(id) : id;
  if (!el) return;
  if (window.__lenis) window.__lenis.scrollTo(el, { offset, duration: 1.4, easing: (t) => 1 - Math.pow(1 - t, 4) });
  else el.scrollIntoView({ behavior: "smooth", block: "center" });
};
