import { CARS } from "../data/cars.js";
import { API_URL } from "./config.js";

let cache = null;

// Пробуем взять машины с бэкенда. Если он не запущен или эндпоинта ещё нет, берём демо-данные.
export function loadCars() {
  if (!cache) {
    cache = fetch(`${API_URL}/api/cars`, { signal: AbortSignal.timeout(2500) })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then((data) => ({
        cars: data.map((car) => ({ ...CARS.find((demo) => demo.id === car.id), ...car })),
        source: "api",
      }))
      .catch(() => ({ cars: CARS, source: "demo" }));
  }
  return cache;
}

export async function getCar(id) {
  const { cars } = await loadCars();
  return cars.find((car) => String(car.id) === String(id)) ?? null;
}
