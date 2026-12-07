import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { LogIn, LogOut, Menu, X } from "lucide-react";
import { getUser, logout } from "../api/auth.js";
import { EASE } from "./effects.jsx";

const LINKS = [
  { to: "/catalog", label: "Каталог" },
  { to: "/bookings", label: "Мои брони" },
];

export default function Navbar() {
  const [user, setUser] = useState(getUser);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const syncUser = () => setUser(getUser());
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("renta:auth", syncUser);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("renta:auth", syncUser);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <>
      <header className={`navbar ${scrolled ? "is-scrolled" : ""}`}>
        <Link to="/" className="navbar__logo">
          РЕНТАЧКА
          <span className="navbar__dot" />
        </Link>

        <nav className="navbar__links">
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to}>
              {link.label}
            </NavLink>
          ))}
          {user?.is_admin === 1 && <NavLink to="/admin">Админка</NavLink>}
        </nav>

        <div className="navbar__actions">
          {user ? (
            <button className="btn btn--ghost btn--sm" onClick={handleLogout}>
              <LogOut size={16} />
              Выйти
            </button>
          ) : (
            <Link to="/login" className="btn btn--ghost btn--sm">
              <LogIn size={16} />
              Войти
            </Link>
          )}
          <button className="navbar__burger" onClick={() => setOpen((value) => !value)} aria-label="Меню">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.nav className="mobile-menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {[
              ...LINKS,
              ...(user?.is_admin === 1 ? [{ to: "/admin", label: "Админка" }] : []),
              { to: "/login", label: user ? "Профиль" : "Войти" },
            ].map((link, i) => (
              <motion.div
                key={link.to}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.08, duration: 0.7, ease: EASE }}
              >
                <Link to={link.to}>{link.label}</Link>
              </motion.div>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
