import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Search } from "lucide-react";
import CarCard from "../components/CarCard.jsx";
import { PageTransition } from "../components/effects.jsx";
import { useCars } from "../hooks/useCars.js";
import { CLASSES } from "../data/cars.js";

const SORTS = {
  asc: "Сначала дешевле",
  desc: "Сначала дороже",
};

export default function Catalog() {
  const { cars, source, loading } = useCars();
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("Все");
  const [order, setOrder] = useState("asc");

  const list = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return cars
      .filter((car) => (tag === "Все" || car.tag === tag) && car.name.toLowerCase().includes(needle))
      .sort((a, b) => (order === "asc" ? a.pricePerDay - b.pricePerDay : b.pricePerDay - a.pricePerDay));
  }, [cars, query, tag, order]);

  const resetFilters = () => {
    setQuery("");
    setTag("Все");
  };

  const sourceText = loading
    ? "Загружаем машины..."
    : source === "api"
      ? "Данные с бэкенда"
      : "Демо-данные: бэкенд пока не подключен";

  return (
    <PageTransition>
      <header className="catalog-head">
        <div>
          <p className="eyebrow">Каталог</p>
          <h1 className="section-title">
            Выбери свою <span className="gradient-accent">тачку</span>
          </h1>
        </div>
        <p className={`source source--${source}`}>
          <span className="source__dot" />
          {sourceText}
        </p>
      </header>

      <div className="catalog-tools">
        <label className="search">
          <Search size={18} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Найти по названию" />
        </label>

        <div className="chips">
          {["Все", ...CLASSES].map((item) => (
            <button key={item} className={`chip ${tag === item ? "is-active" : ""}`} onClick={() => setTag(item)}>
              {tag === item && (
                <motion.span layoutId="chip-active" className="chip__bg" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
              )}
              <span className="chip__label">{item}</span>
            </button>
          ))}
        </div>

        <select className="sort" value={order} onChange={(e) => setOrder(e.target.value)}>
          {Object.entries(SORTS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="grid">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="car-card car-card--skeleton" />
          ))}
        </div>
      ) : list.length > 0 ? (
        <motion.div layout className="grid">
          <AnimatePresence mode="popLayout">
            {list.map((car, index) => (
              <CarCard key={car.id} car={car} index={index} />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="empty">
          <p>Ничего не нашли. Попробуй другой запрос.</p>
          <button className="btn btn--ghost" onClick={resetFilters}>
            Сбросить фильтры
          </button>
        </div>
      )}
    </PageTransition>
  );
}
