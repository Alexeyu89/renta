import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { ArrowUpRight, Gauge, Settings2, Users } from "lucide-react";
import CarSilhouette from "./CarSilhouette.jsx";
import { EASE } from "./effects.jsx";
import { formatRub } from "../lib/format.js";

export default function CarCard({ car, index }) {
  const ref = useRef(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateY = useSpring(useTransform(px, [0, 1], [-7, 7]), { stiffness: 160, damping: 18 });
  const rotateX = useSpring(useTransform(py, [0, 1], [7, -7]), { stiffness: 160, damping: 18 });

  const handleMove = (event) => {
    const rect = ref.current.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width);
    py.set((event.clientY - rect.top) / rect.height);
  };

  const handleLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <motion.article
      ref={ref}
      layout
      className="car-card"
      style={{ rotateX, rotateY, transformPerspective: 900, "--car": car.color }}
      initial={{ opacity: 0, y: 50, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92 }}
      transition={{ delay: index * 0.06, duration: 0.9, ease: EASE }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <span className="car-card__tag">{car.tag}</span>
      <div className="car-card__stage">
        <CarSilhouette shape={car.shape} color={car.color} />
      </div>
      <div className="car-card__body">
        <h3 className="car-card__name">{car.name}</h3>
        <ul className="car-card__specs">
          <li>
            <Users size={15} />
            {car.seats}
          </li>
          <li>
            <Gauge size={15} />
            {car.power} л.с.
          </li>
          <li>
            <Settings2 size={15} />
            {car.gearbox}
          </li>
        </ul>
        <div className="car-card__foot">
          <p className="car-card__price">
            {formatRub(car.pricePerDay)}
            <span> / сутки</span>
          </p>
          <Link to={`/cars/${car.id}`} className="car-card__open" aria-label={`Открыть ${car.name}`}>
            <ArrowUpRight size={20} />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
