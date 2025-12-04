import { Routes, Route, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import { Header } from "./components/header";
import LandingPage from "./pages/LandingPage";
import AmmInterface from "./pages/AmmInterface";
import FheExplorer from "./pages/explorer/FheExplorer";
import CrossChainSwap from "./pages/CrossChainSwap";
import ApiStatus from "./pages/ApiStatus";

const App = () => {
  const location = useLocation();
  
  return (
    <>
      <Toaster richColors position="top-right" />
      <div className="min-h-screen bg-background text-foreground">
        <Header />
        
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/app" element={<AmmInterface />} />
          <Route path="/crosschain" element={<CrossChainSwap />} />
          <Route path="/explorer" element={<FheExplorer />} />
          <Route path="/api-status" element={<ApiStatus />} />
        </Routes>
      </div>
    </>
  );
};

export default App;