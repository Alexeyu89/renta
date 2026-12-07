import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { getUser, login, logout, register } from "../api/auth.js";
import { EASE, PageTransition } from "../components/effects.jsx";

const MODES = {
  login: "Вход",
  register: "Регистрация",
};

export default function Auth() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(getUser);
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError("Похоже, в email ошибка.");
    if (form.password.length < 6) return setError("Пароль — минимум 6 символов.");
    if (mode === "register" && !form.name.trim()) return setError("Напиши, как тебя зовут.");

    setLoading(true);
    try {
      if (mode === "register") {
        await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      } else {
        await login({ email: form.email.trim(), password: form.password });
      }
      navigate(location.state?.from ?? "/catalog");
    } catch (err) {
      if (err.status === 401) setError("Неверный email или пароль.");
      else if (err.status === 409) setError("Этот email уже занят.");
      else if (err.status === 422) setError("Проверь поля: email или пароль не подходят.");
      else setError("Сервер не ответил. Запущен ли бэкенд?");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    setUser(null);
  };

  if (user) {
    return (
      <PageTransition>
        <section className="auth">
          <div className="auth__card">
            <p className="eyebrow">Аккаунт</p>
            <h1 className="section-title">Привет, {user.name}!</h1>
            <p className="note">Вы вошли как {user.email}.</p>
            {user.is_admin === 1 && <p className="note">Роль: администратор.</p>}
            <div className="auth__actions">
              <Link to="/bookings" className="btn btn--primary">
                Мои брони
              </Link>
              <button className="btn btn--ghost" onClick={handleLogout}>
                Выйти
              </button>
            </div>
          </div>
        </section>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <section className="auth">
        <div className="auth__card">
          <div className="tabs">
            {Object.entries(MODES).map(([value, label]) => (
              <button key={value} className={`tab ${mode === value ? "is-active" : ""}`} onClick={() => setMode(value)}>
                {mode === value && <motion.span layoutId="tab-line" className="tab__line" transition={{ duration: 0.5, ease: EASE }} />}
                <span>{label}</span>
              </button>
            ))}
          </div>

          <form className="form" onSubmit={handleSubmit}>
            {mode === "register" && (
              <label className="field">
                <span>Имя</span>
                <input value={form.name} onChange={update("name")} placeholder="Алексей" />
              </label>
            )}
            <label className="field">
              <span>Email</span>
              <input type="email" value={form.email} onChange={update("email")} placeholder="you@mail.ru" autoComplete="email" />
            </label>
            <label className="field">
              <span>Пароль</span>
              <input
                type="password"
                value={form.password}
                onChange={update("password")}
                placeholder="Минимум 6 символов"
                autoComplete="current-password"
              />
            </label>

            {error && <p className="booking__error">{error}</p>}

            <button type="submit" className="btn btn--primary btn--block" disabled={loading}>
              {loading ? "Входим..." : mode === "login" ? "Войти" : "Создать аккаунт"}
            </button>
          </form>

          <p className="note">
            {mode === "login"
              ? "Вход проверяется на бэкенде: email и пароль сверяются с таблицей users."
              : "Аккаунт создаётся на бэкенде в таблице users, после этого ты сразу войдёшь."}
          </p>
        </div>
      </section>
    </PageTransition>
  );
}
