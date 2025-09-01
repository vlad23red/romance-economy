const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

let token: string | null = localStorage.getItem("re_jwt");

export function setToken(t: string | null) {
  token = t;
  if (t) localStorage.setItem("re_jwt", t);
  else localStorage.removeItem("re_jwt");
}

async function req<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const r = await fetch(`${API}${path}`, { ...opts, headers, credentials: "omit" });
  if (!r.ok) throw new Error(await r.text());
  return r.json() as Promise<T>;
}

export const api = {
  register: (login: string, password: string, role: "syusik" | "nedomuzh") =>
    req<{ token: string; user: any }>(`/api/register`, {
      method: "POST",
      body: JSON.stringify({ login, password, role }),
    }),

  login: (login: string, password: string) =>
    req<{ token: string; user: any }>(`/api/login`, {
      method: "POST",
      body: JSON.stringify({ login, password }),
    }),

  me: () => req<{ user: any }>(`/api/me`),

  actions: () =>
    req<{ actions: { action: string; title: string; price: number }[] }>(`/api/actions`),

  ledgerList: () =>
    req<{ entries: { id: string; action: string; points: number; ts: number }[] }>(`/api/ledger`),

  ledgerAdd: (action: string) =>
    req<{ id: string; action: string; points: number; ts: number }>(`/api/ledger`, {
      method: "POST",
      body: JSON.stringify({ action }),
    }),

  ledgerClearMine: () => req<{ ok: boolean }>(`/api/ledger`, { method: "DELETE" }),
};
