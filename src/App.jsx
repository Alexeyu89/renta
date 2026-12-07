import { useCallback, useEffect, useRef, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence } from "motion/react";
import Lenis from "lenis";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import Cursor from "./components/Cursor.jsx";
import Preloader from "./components/Preloader.jsx";
import { ScrollProgress } from "./components/effects.jsx";
import Home from "./pages/Home.jsx";
import Catalog from "./pages/Catalog.jsx";
import CarPage from "./pages/CarPage.jsx";
import Bookings from "./pages/Bookings.jsx";
import Auth from "./pages/Auth.jsx";
import Admin from "./pages/Admin.jsx";
import NotFound from "./pages/NotFound.jsx";

const INTRO_KEY = "renta.intro";

export default function App() {
  const location = useLocation();
  const lenisRef = useRef(null);
  const [introDone, setIntroDone] = useState(() => sessionStorage.getItem(INTRO_KEY) === "1");

  useEffect(() => {
    const lenis = new Lenis({ duration: 1.2 });
    lenisRef.current = lenis;
    let frame = 0;
    const raf = (time) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    lenisRef.current?.scrollTo(0, { immediate: true });
  }, [location.pathname]);

  const finishIntro = useCallback(() => {
    sessionStorage.setItem(INTRO_KEY, "1");
    setIntroDone(true);
  }, []);

  return (
    <>
      <AnimatePresence>{!introDone && <Preloader key="intro" onDone={finishIntro} />}</AnimatePresence>

      {introDone && (
        <>
          <ScrollProgress />
          <Cursor />
          <Navbar />
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<Home />} />
              <Route path="/catalog" element={<Catalog />} />
              <Route path="/cars/:id" element={<CarPage />} />
              <Route path="/bookings" element={<Bookings />} />
              <Route path="/login" element={<Auth />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AnimatePresence>
          <Footer />
        </>
      )}
    </>
  );
}
