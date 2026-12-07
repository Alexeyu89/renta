import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import { CalendarCheck, Car, Check, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { getUser } from "../api/auth.js";
import {
  cancelBookingAsAdmin,
  createCar,
  deleteCar,
  fetchAllBookings,
  fetchCarsList,
  updateCar,
} from "../api/admin.js";
import { EASE, PageTransition } from "../components/effects.jsx";
import { CLASSES } from "../data/cars.js";
import { formatRange, parseISODate } from "../lib/dates.js";
import { formatRub, pluralDays } from "../lib/format.js";

const EMPTY_FORM = {
  name: "",
  tag: "Эконом",
  price_per_day: 2500,
  seats: 5,
  power: 110,
  gearbox: "Автомат",
  color: "#ffd21e",
  shape: "sedan",
  description: "",
};

const SHAPES = [
  ["sedan", "Седан"],
  ["suv", "Внедорожник"],
  ["coupe", "Купе"],
];

const createdFormat = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function formatCreated(value) {
  if (!value) return "—";
  const iso = value.includes("T") ? value : `${value.replace(" ", "T")}Z`;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? value : createdFormat.format(date);
}

export default function Admin() {
  const user = getUser();

  if (!user || user.is_admin !== 1) {
    return (
      <PageTransition>
        <section className="account-empty">
          <p className="eyebrow">Админка</p>
          <h1 className="section-title">
            Только для <span className="gradient-accent">администратора</span>
          </h1>
          <p className="note">Войди под админом, чтобы управлять машинами.</p>
          <Link to="/login" className="btn btn--primary btn--lg">
            Войти
          </Link>
        </section>
      </PageTransition>
    );
  }

  return <AdminPanel />;
}

function AdminPanel() {
  const [view, setView] = useState("cars");
  const [carCount, setCarCount] = useState(null);
  const [bookingCount, setBookingCount] = useState(null);

  return (
    <PageTransition>
      <header className="account-head">
        <p className="eyebrow">Админка</p>
        <h1 className="section-title">
          Управление <span className="gradient-accent">арендой</span>
        </h1>
      </header>

      <div className="admin-tabs" role="tablist" aria-label="Разделы админки">
        <button
          type="button"
          role="tab"
          aria-selected={view === "cars"}
          className={`admin-tab ${view === "cars" ? "is-active" : ""}`}
          onClick={() => setView("cars")}
        >
          <Car size={18} />
          Машины
          {carCount !== null && <span className="admin-tab__count">{carCount}</span>}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === "bookings"}
          className={`admin-tab ${view === "bookings" ? "is-active" : ""}`}
          onClick={() => setView("bookings")}
        >
          <CalendarCheck size={18} />
          Брони
          {bookingCount !== null && <span className="admin-tab__count">{bookingCount}</span>}
        </button>
      </div>

      {view === "cars" ? <CarsPanel onCount={setCarCount} /> : <BookingsPanel onCount={setBookingCount} />}
    </PageTransition>
  );
}

function CarsPanel({ onCount }) {
  const formRef = useRef(null);
  const [cars, setCars] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const rows = await fetchCarsList();
      setCars(rows);
      onCount(rows.length);
    } catch {
      setError("Не удалось загрузить машины. Сервер запущен?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (confirmId === null) return undefined;
    const timer = setTimeout(() => setConfirmId(null), 4000);
    return () => clearTimeout(timer);
  }, [confirmId]);

  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const startEdit = (car) => {
    setForm({
      name: car.name ?? "",
      tag: car.tag ?? "Эконом",
      price_per_day: car.price_per_day ?? 2500,
      seats: car.seats ?? 5,
      power: car.power ?? 110,
      gearbox: car.gearbox ?? "Автомат",
      color: car.color ?? "#ffd21e",
      shape: car.shape ?? "sedan",
      description: car.description ?? "",
    });
    setEditingId(car.id);
    setMessage("");
    setError("");
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!form.name.trim()) return setError("Название не может быть пустым.");
    if (Number(form.price_per_day) <= 0) return setError("Цена должна быть больше нуля.");

    const payload = {
      ...form,
      name: form.name.trim(),
      price_per_day: Number(form.price_per_day),
      seats: Number(form.seats),
      power: Number(form.power),
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateCar(editingId, payload);
        setMessage("Машина обновлена.");
      } else {
        await createCar(payload);
        setMessage("Машина добавлена.");
      }
      resetForm();
      await load();
    } catch (err) {
      if (err.status === 401 || err.status === 403) setError("Сессия истекла. Войди заново.");
      else if (err.status === 404) setError("Машины уже нет. Обнови список.");
      else if (err.status === 422) setError("Проверь поля: где-то неверный тип.");
      else setError("Сервер недоступен. Запущен ли бэкенд?");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (car) => {
    if (confirmId !== car.id) {
      setConfirmId(car.id);
      return;
    }

    setError("");
    setMessage("");
    setConfirmId(null);

    try {
      await deleteCar(car.id);
      if (editingId === car.id) resetForm();
      setMessage(`Машина «${car.name}» удалена.`);
      await load();
    } catch (err) {
      if (err.status === 401 || err.status === 403) setError("Сессия истекла. Войди заново.");
      else if (err.status === 404) setError("Машины уже нет. Обнови список.");
      else setError("Не удалось удалить. Сервер запущен?");
    }
  };

  return (
    <motion.div
      className="admin"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE }}
    >
      <form className="admin__form" ref={formRef} onSubmit={handleSubmit}>
        <h2>{editingId ? "Изменить машину" : "Новая машина"}</h2>

        <label className="field">
          <span>Название</span>
          <input value={form.name} onChange={update("name")} placeholder="Urban One" />
        </label>

        <div className="admin__row-fields">
          <label className="field">
            <span>Класс</span>
            <select value={form.tag} onChange={update("tag")}>
              {CLASSES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Кузов</span>
            <select value={form.shape} onChange={update("shape")}>
              {SHAPES.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="admin__row-fields">
          <label className="field">
            <span>Цена за сутки</span>
            <input type="number" min="1" value={form.price_per_day} onChange={update("price_per_day")} />
          </label>
          <label className="field">
            <span>Мест</span>
            <input type="number" min="1" value={form.seats} onChange={update("seats")} />
          </label>
          <label className="field">
            <span>Л.с.</span>
            <input type="number" min="1" value={form.power} onChange={update("power")} />
          </label>
        </div>

        <div className="admin__row-fields">
          <label className="field">
            <span>Коробка</span>
            <select value={form.gearbox} onChange={update("gearbox")}>
              <option value="Автомат">Автомат</option>
              <option value="Механика">Механика</option>
              <option value="Робот">Робот</option>
              <option value="Редуктор">Редуктор</option>
            </select>
          </label>
          <label className="field">
            <span>Цвет</span>
            <input type="color" value={form.color} onChange={update("color")} className="admin__color" />
          </label>
        </div>

        <label className="field">
          <span>Описание</span>
          <textarea value={form.description} onChange={update("description")} rows={3} placeholder="Коротко о машине" />
        </label>

        {error && <p className="booking__error">{error}</p>}
        {message && (
          <motion.p
            className="admin__success"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <Check size={16} /> {message}
          </motion.p>
        )}

        <div className="admin__form-actions">
          <button type="submit" className="btn btn--primary" disabled={saving}>
            {editingId ? <Pencil size={18} /> : <Plus size={18} />}
            {saving ? "Сохраняем..." : editingId ? "Сохранить" : "Добавить машину"}
          </button>
          {editingId && (
            <button type="button" className="btn btn--ghost" onClick={resetForm}>
              <X size={18} />
              Отмена
            </button>
          )}
        </div>
      </form>

      <div className="admin__list">
        <h2>В базе: {cars.length}</h2>

        {loading ? (
          <p className="note">Загружаем...</p>
        ) : (
          cars.map((car) => (
            <motion.div key={car.id} className="admin__car" layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <span className="admin__dot" style={{ background: car.color ?? "#ffd21e" }} />
              <div className="admin__car-info">
                <strong>{car.name}</strong>
                <p>
                  {car.tag} · {formatRub(car.price_per_day)} / сутки · {car.power} л.с.
                </p>
              </div>
              <div className="admin__car-actions">
                <button className="btn btn--ghost btn--sm" onClick={() => startEdit(car)}>
                  <Pencil size={15} />
                  Изменить
                </button>
                <button
                  className={`btn btn--sm ${confirmId === car.id ? "btn--danger" : "btn--ghost"}`}
                  onClick={() => handleDelete(car)}
                >
                  <Trash2 size={15} />
                  {confirmId === car.id ? "Точно?" : "Удалить"}
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </motion.div>
  );
}

function BookingsPanel({ onCount }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [query, setQuery] = useState("");
  const [confirmId, setConfirmId] = useState(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const rows = await fetchAllBookings();
      const sorted = [...rows].sort((a, b) => String(b.createdAt ?? "").localeCompare(String(a.createdAt ?? "")));
      setBookings(sorted);
      onCount(sorted.length);
    } catch (err) {
      if (err.status === 401 || err.status === 403) setError("Сессия истекла. Войди заново.");
      else if (err.status === 404) setError("Эндпоинт /api/admin/bookings ещё не добавлен на бэкенде.");
      else setError("Не удалось загрузить брони. Сервер запущен?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (confirmId === null) return undefined;
    const timer = setTimeout(() => setConfirmId(null), 4000);
    return () => clearTimeout(timer);
  }, [confirmId]);

  const handleCancel = async (booking) => {
    if (confirmId !== booking.id) {
      setConfirmId(booking.id);
      return;
    }

    setConfirmId(null);
    setError("");
    setMessage("");

    try {
      await cancelBookingAsAdmin(booking.id);
      setMessage(`Бронь № ${booking.id} отменена.`);
      await load();
    } catch (err) {
      if (err.status === 401 || err.status === 403) setError("Сессия истекла. Войди заново.");
      else if (err.status === 404) setError("Брони уже нет. Обнови список.");
      else setError("Не удалось отменить бронь. Сервер запущен?");
    }
  };

  const normalized = query.trim().toLowerCase();
  const visible = bookings.filter((booking) => {
    if (!normalized) return true;
    return [booking.email, booking.carName, String(booking.id)].some((value) =>
      String(value ?? "").toLowerCase().includes(normalized),
    );
  });

  const active = bookings.filter((booking) => booking.status !== "cancelled");
  const revenue = active.reduce((sum, booking) => sum + (Number(booking.total) || 0), 0);

  return (
    <motion.section
      className="admin-bookings"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE }}
    >
      <div className="admin-stats">
        <article className="admin-stat">
          <span>Всего броней</span>
          <strong>{loading ? "…" : bookings.length}</strong>
        </article>
        <article className="admin-stat">
          <span>Активных</span>
          <strong>{loading ? "…" : active.length}</strong>
        </article>
        <article className="admin-stat admin-stat--accent">
          <span>Сумма активных</span>
          <strong>{loading ? "…" : formatRub(revenue)}</strong>
        </article>
      </div>

      <div className="admin-bookings__panel">
        <div className="admin-bookings__head">
          <h2>Брони · {loading ? "…" : visible.length}</h2>
          <label className="admin-bookings__search">
            <Search size={16} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Email, машина или номер"
            />
          </label>
        </div>

        {error && <p className="booking__error">{error}</p>}
        {message && (
          <motion.p
            className="admin__success"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
          >
            <Check size={16} /> {message}
          </motion.p>
        )}

        {loading ? (
          <p className="note">Загружаем брони...</p>
        ) : visible.length === 0 ? (
          <div className="admin-bookings__empty">
            <CalendarCheck size={30} />
            <p>
              {bookings.length === 0
                ? "Броней пока нет. Как только клиент забронирует машину, она появится здесь."
                : "По запросу ничего не найдено."}
            </p>
          </div>
        ) : (
          <div className="admin-bookings__list">
            <AnimatePresence initial={false}>
              {visible.map((booking) => {
                const cancelled = booking.status === "cancelled";
                return (
                  <motion.article
                    key={booking.id}
                    layout
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.35, ease: EASE }}
                    className={`admin-booking ${cancelled ? "is-cancelled" : ""}`}
                  >
                    <div className="admin-booking__main">
                      <div className="admin-booking__top">
                        <span className="admin-booking__id">№ {booking.id}</span>
                        <span className="pill">{cancelled ? "Отменена" : "Подтверждена"}</span>
                      </div>
                      <h3>{booking.carName}</h3>
                      <p className="admin-booking__email">{booking.email}</p>
                      <p>
                        {formatRange(parseISODate(booking.from), parseISODate(booking.to))} ·{" "}
                        {pluralDays(booking.days)}
                      </p>
                    </div>
                    <div className="admin-booking__side">
                      <strong>{formatRub(booking.total)}</strong>
                      <span className="admin-booking__created">создана {formatCreated(booking.createdAt)}</span>
                      {!cancelled && (
                        <button
                          type="button"
                          className={`btn btn--sm ${confirmId === booking.id ? "btn--danger" : "btn--ghost"}`}
                          onClick={() => handleCancel(booking)}
                        >
                          <Trash2 size={15} />
                          {confirmId === booking.id ? "Точно?" : "Отменить"}
                        </button>
                      )}
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </motion.section>
  );
}
