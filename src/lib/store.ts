// Simple client-side persistence layer with a server API fallback.
// On Cloudflare Pages, /api/* functions persist data in D1.
// Locally (Vite dev), data falls back to localStorage so the full flow is testable.

export type Lead = {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  service: string;
  message: string;
  status: "new" | "contacted" | "quoted" | "won" | "lost";
  priority?: "normal" | "high";
  assignee?: string;
  notes?: string;
  consent?: boolean;
  createdAt: string;
  source: string;
};

export type Order = {
  id: string;
  name: string;
  email: string;
  phone: string;
  items: { name: string; qty: number; unit: string }[];
  message?: string;
  consent?: boolean;
  status: "pending" | "processing" | "completed";
  createdAt: string;
};

export type Quotation = {
  id: string;
  customer: string;
  email: string;
  items: { name: string; qty: number; unit: string; rate: string }[];
  notes: string;
  validUntil: string;
  validDays?: number;
  createdAt: string;
};

const DB_KEY = "prado_db_v1";

type DB = { leads: Lead[]; orders: Order[]; quotations: Quotation[]; activity: { id: string; action: string; detail: string; at: string }[]; settings: Record<string, string> };

function readLocal(): DB {
  try {
    return JSON.parse(localStorage.getItem(DB_KEY) || "{}") as DB;
  } catch {
    return {} as DB;
  }
}
function writeLocal(db: DB) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}
function uid() {
  return Math.random().toString(36).slice(2, 10).toUpperCase();
}

async function post(path: string, body: unknown): Promise<any | null> {
  try {
    const res = await fetch(`/api/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) return await res.json();
  } catch {
    /* server not available — local fallback */
  }
  return null;
}

export async function submitLead(data: Omit<Lead, "id" | "status" | "createdAt">) {
  const server = await post("leads", data);
  const db = readLocal();
  const lead: Lead = {
    ...data,
    id: server?.id || uid(),
    status: "new",
    createdAt: new Date().toISOString(),
  };
  db.leads = [lead, ...(db.leads || [])];
  writeLocal(db);
  return lead;
}

export async function submitOrder(data: Omit<Order, "id" | "status" | "createdAt">) {
  const server = await post("orders", data);
  const db = readLocal();
  const order: Order = {
    ...data,
    id: server?.id || uid(),
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  db.orders = [order, ...(db.orders || [])];
  writeLocal(db);
  return order;
}

export function getLeads(): Lead[] {
  return readLocal().leads || [];
}
export function getOrders(): Order[] {
  return readLocal().orders || [];
}
export function updateLead(id: string, patch: Partial<Lead>) {
  const db = readLocal();
  db.leads = (db.leads || []).map((l) => (l.id === id ? { ...l, ...patch } : l));
  writeLocal(db);
}
export function updateOrder(id: string, patch: Partial<Order>) {
  const db = readLocal();
  db.orders = (db.orders || []).map((o) => (o.id === id ? { ...o, ...patch } : o));
  writeLocal(db);
}

/* ---------- server admin ---------- */
export async function serverLogin(password: string): Promise<string | null> {
  try {
    const res = await fetch("/api/admin/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as any;
    sessionStorage.setItem("prado_admin_token", data.token);
    return data.token;
  } catch {
    return null;
  }
}

export function getAdminToken() {
  return sessionStorage.getItem("prado_admin_token");
}

export async function fetchServerData(): Promise<{ leads: Lead[]; orders: Order[] } | null> {
  const token = getAdminToken();
  if (!token) return null;
  try {
    const res = await fetch("/api/admin/data", { headers: { "X-Admin-Token": token } });
    if (!res.ok) return null;
    const data = (await res.json()) as any;
    // merge into local storage so local view stays in sync
    const db = readLocal();
    db.leads = data.leads || [];
    db.orders = data.orders || [];
    writeLocal(db);
    return { leads: db.leads, orders: db.orders };
  } catch {
    return null;
  }
}

export async function updateServerStatus(type: "lead" | "order", id: string, status: string) {
  const token = getAdminToken();
  if (!token) return;
  try {
    await fetch("/api/admin/data", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Admin-Token": token },
      body: JSON.stringify({ type, id, status }),
    });
  } catch { /* ignore — local update still applied */ }
}

export function getQuotations(): Quotation[] {
  return readLocal().quotations || [];
}
export function saveQuotation(q: Quotation) {
  const db = readLocal();
  db.quotations = [q, ...(db.quotations || [])];
  writeLocal(db);
}
export function logActivity(action: string, detail: string) {
  const db = readLocal();
  db.activity = [{ id: uid(), action, detail, at: new Date().toISOString() }, ...(db.activity || [])].slice(0, 100);
  writeLocal(db);
}
export function getActivity() {
  return readLocal().activity || [];
}

/* ---------- cart ---------- */
export type CartItem = { id: string; name: string; unit: string; qty: number };
const CART_KEY = "prado_cart_v1";
export function getCart(): CartItem[] {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  } catch {
    return [];
  }
}
export function saveCart(items: CartItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}
