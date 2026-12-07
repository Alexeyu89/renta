import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__top">
        <div>
          <p className="eyebrow">Связаться</p>
          <a href="mailto:hello@renta.example">hello@renta.example</a>
          <p>Ежедневно, 9:00–21:00</p>
        </div>
        <nav className="footer__nav">
          <Link to="/catalog">Каталог</Link>
          <Link to="/bookings">Мои брони</Link>
          <Link to="/login">Вход</Link>
        </nav>
      </div>
      <Link to="/" className="footer__wordmark" aria-label="На главную">
        РЕНТАЧКА
      </Link>
      <p className="footer__copy">© 2026 Рентачка. Учебный проект.</p>
    </footer>
  );
}
