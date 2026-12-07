import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowRight, Fuel, MapPin, ShieldCheck, Undo2 } from "lucide-react";
import CarSilhouette, { CarDrawing } from "../components/CarSilhouette.jsx";
import { Counter, EASE, Magnetic, Marquee, PageTransition } from "../components/effects.jsx";
import { CLASSES } from "../data/cars.js";

const ROAD = "M210 500 C340 500 300 170 520 230 S780 500 880 120";

const STATS = [
  { to: 120, suffix: "+", label: "машин в парке" },
  { to: 4.9, decimals: 1, label: "средняя оценка клиентов" },
  { to: 24, suffix: "/7", label: "поддержка на связи" },
  { to: 15, suffix: " мин", label: "от заявки до ключей" },
];

const STEPS = [
  { title: "Выбери машину", text: "От эконома до спорткара. Фильтры по классу, цене и типу кузова." },
  { title: "Укажи даты", text: "Сразу видно, когда машина свободна. Занятые дни не пропустишь." },
  { title: "Забери ключи", text: "Привезём к подъезду или заберёшь сам. Бронь подтверждаем сразу." },
];

const PERKS = [
  { icon: ShieldCheck, title: "Страховка включена", text: "ОСАГО и КАСКО уже в цене. Никаких доплат на стойке.", big: true },
  { icon: Undo2, title: "Отмена за 24 часа", text: "Передумал? Отмени заранее, деньги вернём полностью." },
  { icon: MapPin, title: "Подача к подъезду", text: "Привезём машину туда, где тебе удобно." },
  { icon: Fuel, title: "Полный бак", text: "Заправка по факту, без сюрпризов при сдаче." },
];

export default function Home() {
  return (
    <PageTransition>
      <Hero />
      <Stats />
      <HowItWorks />
      <Perks />
      <CallToAction />
    </PageTransition>
  );
}

function HeroLine({ words, delay, accent = false }) {
  return (
    <span className="hero__line">
      {words.map((word, i) => (
        <span className="mask" key={word}>
          <motion.span
            className={accent ? "gradient-accent" : undefined}
            style={{ display: "inline-block" }}
            initial={{ y: "110%" }}
            animate={{ y: "0%" }}
            transition={{ delay: delay + i * 0.09, duration: 1, ease: EASE }}
          >
            {word}
            {i < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

function Hero() {
  return (
    <section className="hero">
      <div className="hero__glow hero__glow--sun" />
      <div className="hero__glow hero__glow--violet" />

      <motion.p className="eyebrow" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.8, ease: EASE }}>
        Прокат машин на любые даты
      </motion.p>

      <h1 className="hero__title">
        <HeroLine words={["Любая", "машина."]} delay={0.3} />
        <HeroLine words={["Любой", "день."]} delay={0.45} accent />
      </h1>

      <motion.div className="hero__bottom" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.8, ease: EASE }}>
        <p className="hero__sub">Выбери машину, укажи даты и поехали. Без очередей, скрытых платежей и долгих договоров.</p>
        <div className="hero__actions">
          <Link to="/catalog" className="btn btn--primary btn--lg">
            Выбрать машину
            <ArrowRight size={20} />
          </Link>
          <a href="#how" className="btn btn--ghost btn--lg">
            Как это работает
          </a>
        </div>
      </motion.div>

      <div className="hero__stage" aria-hidden="true">
        <motion.div
          className="hero__car"
          initial={{ x: "-45vw", opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 55, damping: 18, mass: 1.1, delay: 0.5 }}
        >
          <CarSilhouette shape="sedan" color="#ffd21e" className="car-svg--intro" />
        </motion.div>
        <div className="hero__speed">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <span key={i} style={{ top: `${12 + i * 11}%`, width: `${140 + (i % 3) * 110}px`, animationDelay: `${i * 0.4}s` }} />
          ))}
        </div>
      </div>
      <div className="hero__road" aria-hidden="true" />

      <Marquee items={CLASSES} />
    </section>
  );
}

function Stats() {
  return (
    <section className="stats">
      {STATS.map((stat, i) => (
        <motion.div
          key={stat.label}
          className="stats__item"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ delay: i * 0.1, duration: 0.9, ease: EASE }}
        >
          <p className="stats__num">
            <Counter to={stat.to} suffix={stat.suffix} decimals={stat.decimals} />
          </p>
          <p className="stats__label">{stat.label}</p>
        </motion.div>
      ))}
    </section>
  );
}

function HowItWorks() {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    setActive(Math.min(STEPS.length - 1, Math.floor(value * STEPS.length)));
  });

  return (
    <section id="how" className="how" ref={ref}>
      <div className="how__sticky">
        <div className="how__text">
          <p className="eyebrow">Как это работает</p>
          <h2 className="section-title">
            Три шага <span className="gradient-accent">до руля</span>
          </h2>
          <ol className="how__steps">
            {STEPS.map((step, i) => (
              <li key={step.title} className={`how__step ${i === active ? "is-active" : ""}`}>
                <span className="how__num">0{i + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
        <RoadScene progress={scrollYProgress} />
      </div>
    </section>
  );
}

// Машина едет по дороге, пока ты листаешь страницу: позицию считаем по длине SVG-пути.
function RoadScene({ progress }) {
  const pathRef = useRef(null);
  const trailRef = useRef(null);
  const carRef = useRef(null);

  const draw = (value) => {
    const path = pathRef.current;
    const car = carRef.current;
    if (!path || !car) return;
    const length = path.getTotalLength();
    const distance = Math.min(Math.max(value, 0), 1) * length;
    const point = path.getPointAtLength(distance);
    const next = path.getPointAtLength(Math.min(distance + 2, length));
    const angle = (Math.atan2(next.y - point.y, next.x - point.x) * 180) / Math.PI;
    car.setAttribute("transform", `translate(${point.x} ${point.y}) rotate(${angle})`);
    trailRef.current.setAttribute("stroke-dasharray", `${distance} ${length}`);
  };

  useEffect(() => {
    draw(progress.get());
  }, []);

  useMotionValueEvent(progress, "change", draw);

  return (
    <div className="how__stage">
      <svg viewBox="0 0 1000 600" className="how__svg" style={{ "--car": "#ffd21e" }} aria-hidden="true">
        <path ref={pathRef} d={ROAD} className="road road--base" />
        <path ref={trailRef} d={ROAD} className="road road--trail" />
        <g ref={carRef}>
          <g transform="scale(0.55) translate(-300 -200)">
            <CarDrawing shape="sedan" />
          </g>
        </g>
      </svg>
    </div>
  );
}

function Perks() {
  return (
    <section className="perks">
      <div className="perks__head">
        <p className="eyebrow">Почему мы</p>
        <h2 className="section-title">
          Всё включено. <span className="gradient-accent">Ничего скрытого.</span>
        </h2>
      </div>
      <div className="bento">
        {PERKS.map((perk, i) => (
          <PerkCard key={perk.title} perk={perk} index={i} />
        ))}
      </div>
    </section>
  );
}

function PerkCard({ perk, index }) {
  const Icon = perk.icon;

  // Подсветка следует за курсором внутри карточки.
  const handleMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`);
  };

  return (
    <motion.article
      className={`bento__card ${perk.big ? "bento__card--big" : ""}`}
      onPointerMove={handleMove}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ delay: index * 0.08, duration: 0.9, ease: EASE }}
    >
      <span className="bento__icon">
        <Icon size={26} />
      </span>
      <h3>{perk.title}</h3>
      <p>{perk.text}</p>
    </motion.article>
  );
}

function CallToAction() {
  return (
    <section className="cta">
      <motion.h2
        className="cta__title"
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 1, ease: EASE }}
      >
        Поехали<span className="gradient-accent">?</span>
      </motion.h2>
      <Magnetic>
        <Link to="/catalog" className="btn btn--primary btn--xl">
          Выбрать машину
          <ArrowRight size={22} />
        </Link>
      </Magnetic>
    </section>
  );
}
