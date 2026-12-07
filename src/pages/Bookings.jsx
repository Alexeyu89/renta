import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { getUser } from "../api/auth.js";
import { cancelBooking, fetchMyBookings } from "../api/bookings.js";
import { EASE, PageTransition } from "../components/effects.jsx";
import { useCars } from "../hooks/useCars.js";
import { parseISODate, formatRange } from "../lib/dates.js";
import { formatRub, pluralDays } from "../lib/format.js";

export default function Bookings() {
  const user = getUser();

  if (!user) {
    return (
      <PageTransition>
        <section className="account-empty">
          <p className="eyebrow">Личный кабинет</p>
          <h1 className="section-title">
            Войди, чтобы увидеть <span className="gradient-accent">брони</span>
          </h1>
          <Link to="/login" className="btn btn--primary btn--lg">
            Войти
          </Link>
        </section>
      </PageTransition>
    );
  }

  return <MyBookings email={user.email} />;
}

function MyBookings({ email }) {
  const { cars } = useCars();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const names = new Map(cars.map((car) => [car.id, car.name]));

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      setItems(await fetchMyBookings(email));
    } catch {
      setError("Не удалось загрузить брони. Сервер запущен?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [email]);

  const handleCancel = async (id) => {
    setError("");
    try {
      await cancelBooking(id);
      await load();
    } catch (err) {
      setError(err.status === 404 ? "Этой брони уже нет." : "Не удалось отменить. Сервер запущен?");
    }
  };

  return (
    <PageTransition>
      <header className="account-head">
        <p className="eyebrow">Личный кабинет</p>
        <h1 className="section-title">
          Мои <span className="gradient-accent">брони</span>
        </h1>
      </header>

      {error && <p className="booking__error admin__message">{error}</p>}

      {loading ? (
        <p className="note admin__message">Загружаем...</p>
      ) : items.length === 0 ? (
        <div className="empty">
          <p>Броней пока нет.</p>
          <Link to="/catalog" className="btn btn--primary">
            Выбрать машину
          </Link>
        </div>
      ) : (
        <motion.ul layout className="bookings">
          <AnimatePresence>
            {items.map((booking) => (
              <BookingItem
                key={booking.id}
                booking={booking}
                carName={names.get(booking.carId) ?? `Машина #${booking.carId}`}
                onCancel={handleCancel}
              />
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </PageTransition>
  );
}

function BookingItem({ booking, carName, onCancel }) {
  const cancelled = booking.status === "cancelled";
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE }}
      className={`booking-item ${cancelled ? "is-cancelled" : ""}`}
    >
      <div>
        <p className="eyebrow">Бронь № {String(booking.id).slice(-6)}</p>
        <h3>{carName}</h3>
        <p>
          {formatRange(parseISODate(booking.from), parseISODate(booking.to))} · {pluralDays(booking.days)}
        </p>
      </div>
      <div className="booking-item__side">
        <span className="pill">{cancelled ? "Отменена" : "Подтверждена"}</span>
        <strong>{formatRub(booking.total)}</strong>
        {!cancelled && (
          <button className="btn btn--ghost btn--sm" onClick={() => onCancel(booking.id)}>
            Отменить
          </button>
        )}
      </div>
    </motion.li>
  );
}
