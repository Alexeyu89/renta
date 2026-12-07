import { useEffect, useRef } from "react";
import { animate, motion, useInView, useScroll, useSpring } from "motion/react";

export const EASE = [0.16, 1, 0.3, 1];

export function PageTransition({ children }) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.6, ease: EASE }}
    >
      {children}
    </motion.main>
  );
}

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 40 });
  return <motion.div className="scroll-progress" style={{ scaleX }} />;
}

export function Marquee({ items }) {
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {[...items, ...items].map((item, i) => (
          <span key={i}>
            {item}
            <b>✦</b>
          </span>
        ))}
      </div>
    </div>
  );
}

// Кнопка «липнет» к курсору: двигается за мышкой и возвращается на место.
export function Magnetic({ children, strength = 0.35 }) {
  const ref = useRef(null);
  const x = useSpring(0, { stiffness: 200, damping: 18 });
  const y = useSpring(0, { stiffness: 200, damping: 18 });

  const handleMove = (event) => {
    const rect = ref.current.getBoundingClientRect();
    x.set((event.clientX - (rect.left + rect.width / 2)) * strength);
    y.set((event.clientY - (rect.top + rect.height / 2)) * strength);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div ref={ref} className="magnetic" style={{ x, y }} onPointerMove={handleMove} onPointerLeave={handleLeave}>
      {children}
    </motion.div>
  );
}

// Считает от 0 до `to`, когда блок появляется на экране.
export function Counter({ to, suffix = "", decimals = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const initial = `${(0).toFixed(decimals)}${suffix}`;

  useEffect(() => {
    if (!inView) return undefined;
    const controls = animate(0, to, {
      duration: 1.8,
      ease: EASE,
      onUpdate: (v) => {
        ref.current.textContent = `${v.toFixed(decimals)}${suffix}`;
      },
    });
    return () => controls.stop();
  }, [inView, to, decimals, suffix]);

  return <span ref={ref}>{initial}</span>;
}

// Плавно пересчитывает число при изменении value (например, цену при смене дат).
export function AnimatedNumber({ value, format }) {
  const ref = useRef(null);
  const shown = useRef(value);

  useEffect(() => {
    const controls = animate(shown.current, value, {
      duration: 0.7,
      ease: EASE,
      onUpdate: (v) => {
        shown.current = v;
        ref.current.textContent = format(v);
      },
    });
    return () => controls.stop();
  }, [value, format]);

  return <span ref={ref} />;
}
