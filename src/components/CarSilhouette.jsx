const SHAPES = {
  sedan: {
    body: "M26 168 L24 146 Q24 132 40 129 L98 121 Q122 118 136 98 L192 58 Q210 44 240 42 L374 40 Q402 40 422 62 L468 110 Q484 122 512 124 L566 128 Q586 130 590 150 L592 170 Q592 184 578 184 L484 184 L116 184 L46 184 Q28 184 26 168 Z",
    glass: "M140 118 L196 66 Q210 56 240 55 L366 54 Q388 54 402 70 L448 116 Z",
    wheels: [
      [130, 166],
      [480, 166],
    ],
  },
  coupe: {
    body: "M24 168 L22 150 Q22 136 38 132 L92 126 Q118 124 138 106 L200 74 Q218 64 246 62 L366 60 Q394 60 414 78 L470 116 Q488 126 516 127 L566 129 Q586 131 590 150 L592 170 Q592 184 578 184 L484 184 L116 184 L42 184 Q26 184 24 168 Z",
    glass: "M144 116 L204 80 Q216 72 244 71 L360 70 Q382 70 396 84 L436 114 Z",
    wheels: [
      [134, 166],
      [478, 166],
    ],
  },
  suv: {
    body: "M26 172 L24 124 Q24 106 42 102 L66 96 L84 56 Q92 40 112 38 L432 36 Q456 36 470 54 L516 110 Q526 122 552 124 L578 127 Q594 130 596 150 L596 172 Q596 184 584 184 L46 184 Q28 184 26 172 Z",
    glass: "M68 98 L90 60 Q96 50 116 50 L426 50 Q440 50 450 62 L500 112 Z",
    wheels: [
      [140, 166],
      [470, 166],
    ],
  },
};

function spokes(cx, cy) {
  return Array.from({ length: 5 }, (_, k) => {
    const angle = (k * 2 * Math.PI) / 5;
    const sin = Math.sin(angle);
    const cos = Math.cos(angle);
    return `M${(cx + sin * 4).toFixed(1)} ${(cy - cos * 4).toFixed(1)}L${(cx + sin * 19).toFixed(1)} ${(cy - cos * 19).toFixed(1)}`;
  }).join("");
}

function Wheel({ cx, cy }) {
  return (
    <g className="car-svg__wheel" style={{ transformOrigin: `${cx}px ${cy}px` }}>
      <circle cx={cx} cy={cy} r="34" className="car-svg__tire" />
      <circle cx={cx} cy={cy} r="22" className="car-svg__rim" />
      <path d={spokes(cx, cy)} className="car-svg__spokes" />
      <circle cx={cx} cy={cy} r="5" className="car-svg__hub" />
    </g>
  );
}

// Сам рисунок машины без обёртки <svg>, его можно вставить в любой другой svg.
export function CarDrawing({ shape = "sedan" }) {
  const car = SHAPES[shape] ?? SHAPES.sedan;
  return (
    <>
      <ellipse cx="300" cy="200" rx="250" ry="9" className="car-svg__shadow" />
      <path d={car.body} className="car-svg__body" />
      <path d={car.glass} className="car-svg__glass" />
      <path d="M40 150 Q300 138 560 148" className="car-svg__line" />
      {car.wheels.map(([cx, cy]) => (
        <Wheel key={cx} cx={cx} cy={cy} />
      ))}
    </>
  );
}

export default function CarSilhouette({ shape = "sedan", color = "#ffd21e", className = "" }) {
  return (
    <svg viewBox="0 0 600 220" className={`car-svg ${className}`} style={{ "--car": color }} role="img" aria-label="Силуэт автомобиля">
      <CarDrawing shape={shape} />
    </svg>
  );
}
