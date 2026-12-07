import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Check, Gauge, Settings2, Ticket, Timer, Users } from "lucide-react";
import CarSilhouette from "../components/CarSilhouette.jsx";
import { AnimatedNumber, EASE, PageTransition } from "../components/effects.jsx";
import { getCar } from "../api/cars.js";
import { createBooking, fetchMyBookings } from "../api/bookings.js";
import { getUser } from "../api/auth.js";
import { busyRangesFor, calcPrice, findConflict, LONG_RENT_DAYS, LONG_RENT_DISCOUNT } from "../lib/booking.js";
import { addDays, formatRange, nightsBetween, parseISODate, startOfToday, toISODate } from "../lib/dates.js";
import { formatRub, pluralDays } from "../lib/format.js";

const INCLUDED = ["Страховка ОСАГО и КАСКО", "Поддержка 24/7 на связи", "Бесплатная отмена за 24 часа", "Полный бак при выдаче"];

export default function CarPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = getUser();
  const today = useMemo(() => startOfToday(), []);
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [from, setFrom] = useState(() => toISODate(addDays(today, 1)));
  const [to, setTo] = useState(() => toISODate(addDays(today, 4)));
  const [version, setVersion] = useState(0);
  const [myBookings, setMyBookings] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [ticket, setTicket] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getCar(id).then((found) => {
      if (!active) return;
      setCar(found);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;
    fetchMyBookings(user.email)
      .then((list) => {
        if (active) setMyBookings(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.email, version]);

  const fromDate = parseISODate(from);
  const toDate = parseISODate(to);
  const valid = nightsBetween(fromDate, toDate) >= 1 && fromDate >= today;
  const price = car && valid ? calcPrice(car.pricePerDay, fromDate, toDate) : null;
  const busy = useMemo(() => (car ? busyRangesFor(car.id, myBookings, today) : []), [car, today, myBookings]);
  const conflict = price ? findConflict(busy, fromDate, toDate) : null;

  const handleFromChange = (value) => {
    setFrom(value);
    const nextFrom = parseISODate(value);
    if (nightsBetween(nextFrom, parseISODate(to)) < 1) {
      setTo(toISODate(addDays(nextFrom, 1)));
    }
  };

  const handleBook = async () => {
    setError("");
    if (!user) {
      navigate("/login", { state: { from: `/cars/${id}` } });
      return;
    }
    if (!valid) {
      setError("Проверь даты: возврат минимум через сутки.");
      return;
    }
    if (conflict) {
      setError(`Машина занята ${formatRange(conflict.from, conflict.to)}. Выбери другие даты.`);
      return;
    }
    setSubmitting(true);
    try {
      await createBooking({
        email: user.email,
        carId: car.id,
        from,
        to,
        days: price.days,
        total: price.total,
      });
      setTicket({ carName: car.name, from, to, days: price.days, total: price.total });
      setVersion((v) => v + 1);
    } catch {
      setError("Не удалось создать бронь. Сервер запущен?");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <PageTransition>
        <div className="car-page car-page--state">
          <div className="car-card car-card--skeleton" />
        </div>
      </PageTransition>
    );
  }

  if (!car) {
    return (
      <PageTransition>
        <section className="notfound">
          <h1 className="section-title">Машина не найдена</h1>
          <Link to="/catalog" className="btn btn--ghost">
            К каталогу
          </Link>
        </section>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="car-page" style={{ "--car": car.color }}>
        <div className="car-page__main">
          <Link to="/catalog" className="back">
            <ArrowLeft size={18} /> Все машины
          </Link>

          <motion.div
            className="car-page__stage"
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1.1, ease: EASE }}
          >
            <div className="car-page__glow" />
            <CarSilhouette shape={car.shape} color={car.color} className="car-page__svg" />
          </motion.div>

          <p className="eyebrow">{car.tag}</p>
          <h1 className="section-title car-page__name">{car.name}</h1>
          <p className="car-page__desc">{car.description}</p>

          <ul className="specs">
            <Spec icon={Users} label="Мест" value={car.seats} />
            <Spec icon={Gauge} label="Мощность" value={`${car.power} л.с.`} />
            <Spec icon={Timer} label="0–100 км/ч" value={`${car.acceleration} с`} />
            <Spec icon={Settings2} label="Коробка" value={car.gearbox} />
          </ul>

          <h2 className="car-page__subtitle">В стоимость входит</h2>
          <ul className="included">
            {INCLUDED.map((item) => (
              <li key={item}>
                <Check size={18} />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <aside className="booking">
          <AnimatePresence mode="wait">
            {ticket ? (
              <motion.div
                key="ticket"
                className="ticket"
                initial={{ opacity: 0, y: 50, rotate: -4 }}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", stiffness: 120, damping: 16 }}
              >
                <Ticket size={28} />
                <p className="eyebrow">Бронь подтверждена</p>
                <h3>{ticket.carName}</h3>
                <p>
                  {formatRange(parseISODate(ticket.from), parseISODate(ticket.to))} · {pluralDays(ticket.days)}
                </p>
                <p className="ticket__total">{formatRub(ticket.total)}</p>
                <div className="booking__actions">
                  <Link to="/bookings" className="btn btn--primary">
                    Мои брони
                  </Link>
                  <button className="btn btn--ghost" onClick={() => setTicket(null)}>
                    Ещё бронь
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="form"
                className="booking__form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
              >
                <div className="booking__price">
                  <span className="booking__label">Цена за сутки</span>
                  <p className="booking__per-day">
                    <AnimatedNumber value={car.pricePerDay} format={formatRub} />
                  </p>
                </div>

                <div className="booking__dates">
                  <label>
                    <span>Забрать</span>
                    <input type="date" min={toISODate(today)} value={from} onChange={(e) => handleFromChange(e.target.value)} />
                  </label>
                  <label>
                    <span>Вернуть</span>
                    <input type="date" min={toISODate(addDays(fromDate, 1))} value={to} onChange={(e) => setTo(e.target.value)} />
                  </label>
                </div>

                <div className="booking__summary">
                  {price ? (
                    <>
                      <div className="row">
                        <span>
                          {pluralDays(price.days)} × {formatRub(car.pricePerDay)}
                        </span>
                        <span>{formatRub(price.base)}</span>
                      </div>
                      {price.discount > 0 && (
                        <div className="row row--discount">
                          <span>
                            Скидка {Math.round(LONG_RENT_DISCOUNT * 100)}% за {LONG_RENT_DAYS}+ дней
                          </span>
                          <span>−{formatRub(price.discount)}</span>
                        </div>
                      )}
                      <div className="row row--total">
                        <span>Итого</span>
                        <AnimatedNumber value={price.total} format={formatRub} />
                      </div>
                    </>
                  ) : (
                    <p className="booking__hint">Выбери даты: минимум одна ночь.</p>
                  )}
                </div>

                <div className="booking__busy">
                  <p className="booking__label">Занятые даты</p>
                  <div className="busy-list">
                    {busy.map((range) => (
                      <span key={`${range.source}-${range.from.getTime()}`} className={`busy ${range.source === "mine" ? "busy--mine" : ""}`}>
                        {formatRange(range.from, range.to)}
                      </span>
                    ))}
                  </div>
                </div>

                {(error || (conflict && user)) && (
                  <p className="booking__error">
                    {error || `Машина занята ${formatRange(conflict.from, conflict.to)}. Выбери другие даты.`}
                  </p>
                )}

                <button
                  className="btn btn--primary btn--block"
                  onClick={handleBook}
                  disabled={submitting || (Boolean(user) && (!valid || Boolean(conflict)))}
                >
                  {submitting ? "Бронируем..." : user ? "Забронировать" : "Войти и забронировать"}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </aside>
      </div>
    </PageTransition>
  );
}

function Spec({ icon: Icon, label, value }) {
  return (
    <li className="spec">
      <Icon size={20} />
      <span className="spec__value">{value}</span>
      <span className="spec__label">{label}</span>
    </li>
  );
}
