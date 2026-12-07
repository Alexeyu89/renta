import { API_URL } from "./config.js";

const USER_KEY = "renta.user";
const TOKEN_KEY = "renta.token";

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

// Настоящий вход: сервер проверяет email и пароль и возвращает токен.
export async function login({ email, password }) {
  let response;

  try {
    response = await fetch(`${API_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    const error = new Error("server");
    error.status = 0;
    throw error;
  }

  if (response.status === 401) {
    const error = new Error("bad-credentials");
    error.status = 401;
    throw error;
  }

  if (!response.ok) {
    const error = new Error(`HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }

  const data = await response.json();
  const user = { name: data.name, email: data.email, is_admin: data.is_admin };

  localStorage.setItem(USER_KEY, JSON.stringify(user));
  localStorage.setItem(TOKEN_KEY, data.token);
  window.dispatchEvent(new Event("renta:auth"));

  return user;
}

export async function register({ name, email, password }) {
  let response;

  try {
    response = await fetch(`${API_URL}/api/auth/registration`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    const error = new Error("server");
    error.status = 0;
    throw error;
  }

  if (response.status === 409) {
    const error = new Error("email-taken");
    error.status = 409;
    throw error;
  }

  if (!response.ok) {
    const error = new Error(`HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }

  // Аккаунт создан — сразу входим, чтобы получить токен.
  return login({ email, password });
}

export function logout() {
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(TOKEN_KEY);
  window.dispatchEvent(new Event("renta:auth"));
}
