import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Outlet } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { useLenis, useRates, useEstimate } from "@/hooks/useParity";
import { ScrollManager } from "@/lib/nav";
import { Nav } from "@/components/parity/sections/Nav";
import { Footer } from "@/components/parity/sections/Footer";
import Home from "@/pages/Home";
import LabPage from "@/pages/LabPage";
import HowPage from "@/pages/HowPage";
import DealRoomPage from "@/pages/DealRoomPage";
import DealPage from "@/pages/DealPage";
import ReportPage from "@/pages/ReportPage";

const INITIAL = { segment: "iphone", source: "sample", model: "", age: 14, storage: 256, condition: "good", battery: 92, currency: "USD", offer: "" };
const KEY = "parity_phone";
const loadPhone = () => {
  try { return { ...INITIAL, ...JSON.parse(localStorage.getItem(KEY) || "{}"), offer: "" }; } catch { return INITIAL; }
};

const Layout = ({ est }) => (
  <div className="grain min-h-screen">
    <Nav />
    <main><Outlet /></main>
    <Footer est={est} />
    <Toaster theme="dark" position="bottom-center" />
  </div>
);

function App() {
  useLenis();
  const rates = useRates();
  const [s, setS] = useState(loadPhone);
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(s)); }, [s]);
  const [rows, setRows] = useState(null);
  const set = (patch) => setS((p) => ({ ...p, ...patch }));
  const { est, error } = useEstimate(s, rows);
  const lab = { s, set, est, error, rows, setRows, rates };
  return (
    <BrowserRouter>
      <ScrollManager />
      <Routes>
        <Route element={<Layout est={est} />}>
          <Route index element={<Home est={est} />} />
          <Route path="lab" element={<LabPage {...lab} />} />
          <Route path="how-it-works" element={<HowPage />} />
          <Route path="deal-room" element={<DealRoomPage {...lab} />} />
          <Route path="deal/:code" element={<DealPage />} />
          <Route path="r/:code" element={<ReportPage />} />
          <Route path="*" element={<Home est={est} />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
