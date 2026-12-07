import { API_URL } from "./config.js";
import { getToken } from "./auth.js";

async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`,
        ...(options.headers ?? {}),
      },
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    const error = new Error("server");
    error.status = 0;
    throw error;
  }

  if (response.status === 401 || response.status === 403) {
    const error = new Error("auth");
    error.status = response.status;
    throw error;
  }

  if (!response.ok) {
    const error = new Error(`HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return response.json();
}

export function fetchCarsList() {
  return request("/api/cars", { method: "GET" });
}

export function createCar(car) {
  return request("/api/cars", { method: "POST", body: JSON.stringify(car) });
}

export function updateCar(id, car) {
  return request(`/api/cars/${id}`, { method: "PUT", body: JSON.stringify(car) });
}

export function deleteCar(id) {
  return request(`/api/cars/${id}`, { method: "DELETE" });
}

export function fetchAllBookings() {
  return request("/api/admin/bookings", { method: "GET" }).then((rows) =>
    rows.map((row) => ({
      id: row.id,
      email: row.user_email,
      carId: row.car_id,
      carName: row.car_name ?? `Машина #${row.car_id}`,
      from: row.date_from,
      to: row.date_to,
      days: row.days,
      total: row.total,
      status: row.status,
      createdAt: row.created_at,
    })),
  );
}

export function cancelBookingAsAdmin(id) {
  return request(`/api/admin/bookings/${id}`, { method: "DELETE" });
}
