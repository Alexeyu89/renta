import { useEffect, useState } from "react";
import { animate, motion } from "motion/react";
import { EASE } from "./effects.jsx";

const WORD = "РЕНТАЧКА";

export default function Preloader({ onDone }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const controls = animate(0, 100, {
      duration: 1.8,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => setCount(Math.round(v)),
      onComplete: () => setTimeout(onDone, 300),
    });
    return () => controls.stop();
  }, [onDone]);

  return (
    <motion.div className="preloader" exit={{ y: "-100%" }} transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}>
      <div className="preloader__word">
        {WORD.split("").map((letter, i) => (
          <span className="mask" key={i}>
            <motion.span
              style={{ display: "inline-block" }}
              initial={{ y: "110%" }}
              animate={{ y: "0%" }}
              transition={{ delay: i * 0.06, duration: 0.8, ease: EASE }}
            >
              {letter}
            </motion.span>
          </span>
        ))}
      </div>
      <div className="preloader__bar">
        <motion.span style={{ scaleX: count / 100 }} />
      </div>
      <p className="preloader__count">{String(count).padStart(3, "0")}</p>
    </motion.div>
  );
}
