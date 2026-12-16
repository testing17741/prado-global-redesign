const LOCAL_KEY = "prado_local_admin";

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
      sessionStorage.setItem(LOCAL_KEY, email);
      return { ok: true, data: { email } };
    }
    if (res.ok && data.ok) sessionStorage.setItem(LOCAL_KEY, email);
    return { ok: res.ok && !!data.ok, data };
  } catch {
    if (import.meta.env.DEV && code === "000000") {
      sessionStorage.setItem(LOCAL_KEY, email);
      return { ok: true, data: { email } };
    }
    return { ok: false, data: { error: "Network error" } };
  }
}

export async function checkSession() {
  try {
    const res = await fetch("/api/auth/me", { credentials: "same-origin" });
    const data: any = await res.json().catch(() => ({}));
    if (res.ok && data.email) return true;
  } catch { /* offline */ }
  return import.meta.env.DEV && !!sessionStorage.getItem(LOCAL_KEY);
}

export async function logout() {
  sessionStorage.removeItem(LOCAL_KEY);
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
