import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "./components/layout/Sidebar";
import WelcomeModal from "./components/WelcomeModal";
import CategoryPerformance from "./pages/CategoryPerformance";
import DemandForecast from "./pages/DemandForecast";
import MarkdownOptimization from "./pages/MarkdownOptimization";
import RegionalStyleMix from "./pages/RegionalStyleMix";
import SKUExplorer from "./pages/SKUExplorer";

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-bg-primary">
        <WelcomeModal />
        <Sidebar />
        <main className="ml-60 flex-1 p-8">
          <Routes>
            <Route path="/" element={<CategoryPerformance />} />
            <Route path="/forecast" element={<DemandForecast />} />
            <Route path="/markdowns" element={<MarkdownOptimization />} />
            <Route path="/regional" element={<RegionalStyleMix />} />
            <Route path="/skus" element={<SKUExplorer />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
