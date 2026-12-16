const LOCAL_KEY = "prado_local_admin";
const ROLE_KEY = "prado_local_role";
const SUPER_ADMIN_EMAIL = "admin@esitesz.com";

function sessionRole(email: string, role?: string) {
  return role === "superadmin" || email.toLowerCase() === SUPER_ADMIN_EMAIL ? "superadmin" : "team";
}

function storeSession(email: string, role?: string) {
  sessionStorage.setItem(LOCAL_KEY, email);
  sessionStorage.setItem(ROLE_KEY, sessionRole(email, role));
}

export function getSessionRole() {
  return sessionStorage.getItem(ROLE_KEY) || "team";
}

export async function requestCode(email: string) {
  try {
    const res = await fetch("/api/auth/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const text = await res.text();
    let data: any = {};
    try { data = JSON.parse(text); } catch { /* dev server HTML */ }
    if (import.meta.env.DEV && (!res.ok || !data.ok)) {
      return { ok: true, data: { devCode: "000000" } };
    }
    return { ok: res.ok, data };
  } catch {
    if (import.meta.env.DEV) return { ok: true, data: { devCode: "000000" } };
    return { ok: false, data: { error: "Network error" } };
  }
}

export async function verifyCode(email: string, code: string) {
  try {
    const res = await fetch("/api/auth/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code }),
      credentials: "same-origin",
    });
    let data: any = {};
    try { data = await res.json(); } catch { /* dev server HTML */ }
    if (import.meta.env.DEV && (!res.ok || !data.ok)) {
      if (code !== "000000") return { ok: false, data: { error: "Local code is 000000" } };
      storeSession(email, "superadmin");
      return { ok: true, data: { email, role: "superadmin" } };
    }
    if (res.ok && data.ok) storeSession(email, data.role);
    return { ok: res.ok && !!data.ok, data };
  } catch {
    if (import.meta.env.DEV && code === "000000") {
      storeSession(email, "superadmin");
      return { ok: true, data: { email, role: "superadmin" } };
    }
    return { ok: false, data: { error: "Network error" } };
  }
}

export async function checkSession() {
  try {
    const res = await fetch("/api/auth/me", { credentials: "same-origin" });
    const data: any = await res.json().catch(() => ({}));
    if (res.ok && data.email) {
      storeSession(data.email, data.role);
      return true;
    }
  } catch { /* offline */ }
  return import.meta.env.DEV && !!sessionStorage.getItem(LOCAL_KEY);
}

export async function logout() {
  sessionStorage.removeItem(LOCAL_KEY);
  sessionStorage.removeItem(ROLE_KEY);
  await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" }).catch(() => {});
}

export async function adminFetch(path: string, options: RequestInit = {}) {
  try {
    const res = await fetch(`/api/admin/${path}`, {
      ...options,
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    });
    if (!res.ok) return null;
    const text = await res.text();
    try { return JSON.parse(text); } catch { return null; }
  } catch {
    return null;
  }
}
