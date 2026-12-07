import { useEffect, useState } from "react";
import { loadCars } from "../api/cars.js";

export function useCars() {
  const [state, setState] = useState({ cars: [], source: "demo", loading: true });

  useEffect(() => {
    let active = true;
    loadCars().then((result) => {
      if (active) setState({ ...result, loading: false });
    });
    return () => {
      active = false;
    };
  }, []);

  return state;
}
