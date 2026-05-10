import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { Package, LayoutDashboard, Lightbulb } from 'lucide-react';
import MorningSummary from './pages/MorningSummary';
import InventoryManagement from './pages/InventoryManagement';
import AICoach from './pages/AICoach';

function App() {
  return (
    <BrowserRouter>
      <div className="flex h-screen bg-cream overflow-hidden font-sans">
        {/* Sidebar */}
        <aside className="w-64 bg-darkgreen text-white flex flex-col h-full shadow-xl z-20">
          <div className="p-6 border-b border-white/10">
            <h1 className="text-2xl font-bold tracking-tight text-cream flex items-center gap-2">
              <Package className="h-6 w-6" /> OpsFlow
            </h1>
            <p className="text-sm text-white/70 mt-1">KOBİ İşletmeci Dashboard</p>
          </div>
          
          <nav className="flex-1 p-4 space-y-2">
            <Link to="/" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10 transition-colors">
              <LayoutDashboard className="h-5 w-5" />
              <span>Sabah Özeti</span>
            </Link>
            <Link to="/inventory" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10 transition-colors">
              <Package className="h-5 w-5" />
              <span>Stok Yönetimi</span>
            </Link>
            <Link to="/ai-coach" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10 transition-colors text-terracota font-medium bg-white/5 border border-terracota/20">
              <Lightbulb className="h-5 w-5" />
              <span>AI Koç</span>
            </Link>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="/" element={<MorningSummary />} />
            <Route path="/inventory" element={<InventoryManagement />} />
            <Route path="/ai-coach" element={<AICoach />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
