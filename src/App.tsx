import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Nav, Footer, GiveDialog } from "./shared";
import { PlayerProvider } from "./Player";
import Home from "./pages/Home";
import WhoWeAre from "./pages/WhoWeAre";
import Extensions from "./pages/Extensions";
import ImNew from "./pages/ImNew";
import Messages from "./pages/Messages";
import MessageDetail from "./pages/MessageDetail";
import { Events, Contact } from "./pages/Other";
import Admin from "./pages/Admin";

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);
  return null;
}

export default function App() {
  const [give, setGive] = useState(false);
  return (
    <BrowserRouter>
      <ScrollToTop />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[60] focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-bold"
      >
        Skip to content
      </a>
      <PlayerProvider>
        <Nav onGive={() => setGive(true)} />
        <main id="main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/who-we-are" element={<WhoWeAre />} />
            <Route path="/extensions" element={<Extensions />} />
            <Route path="/im-new" element={<ImNew />} />
            <Route path="/events" element={<Events />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/messages/:id" element={<MessageDetail />} />
            {/* Old links keep working */}
            <Route path="/sermons" element={<Navigate to="/messages" replace />} />
            <Route path="/resources" element={<Navigate to="/messages" replace />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer onGive={() => setGive(true)} />
      </PlayerProvider>
      <GiveDialog open={give} onOpenChange={setGive} />
    </BrowserRouter>
  );
}
