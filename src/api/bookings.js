import { API_URL } from "./config.js";

function mapRow(row) {
  return {
    id: row.id,
    carId: row.car_id,
    from: row.date_from,
    to: row.date_to,
    days: row.days,
    total: row.total,
    status: row.status,
    createdAt: row.created_at,
  };
}

function raise(status) {
  const error = new Error(`HTTP ${status}`);
  error.status = status;
  return error;
}

export async function fetchMyBookings(email) {
  let response;

  try {
    response = await fetch(`${API_URL}/api/bookings?user_email=${encodeURIComponent(email)}`, {
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    throw raise(0);
  }

  if (!response.ok) throw raise(response.status);

  const rows = await response.json();
  return rows.map(mapRow);
}

export async function createBooking({ email, carId, from, to, days, total }) {
  let response;

  try {
    response = await fetch(`${API_URL}/api/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_email: email,
        car_id: carId,
        date_from: from,
        date_to: to,
        days,
        total,
      }),
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    throw raise(0);
  }

  if (!response.ok) throw raise(response.status);

  return { carId, from, to, days, total, status: "confirmed" };
}

export async function cancelBooking(id) {
  let response;

  try {
    response = await fetch(`${API_URL}/api/bookings/${id}`, {
      method: "DELETE",
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    throw raise(0);
  }

  if (!response.ok) throw raise(response.status);
}
