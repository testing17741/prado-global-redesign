import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, Trash2, CheckCircle2, Loader2 } from "lucide-react";
import { SEO } from "../components/Layout";
import { getCart, saveCart, submitOrder, type CartItem } from "../lib/store";
import { useEcommerce } from "../lib/settings";

export default function Cart() {
  const ecom = useEcommerce();
  const [items, setItems] = useState<CartItem[]>([]);
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "", consent: false });
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [orderId, setOrderId] = useState("");

  useEffect(() => setItems(getCart()), []);

  function update(id: string, delta: number) {
    const next = items
      .map((i) => (i.id === id ? { ...i, qty: Math.max(0, i.qty + delta) } : i))
      .filter((i) => i.qty > 0);
    setItems(next);
    saveCart(next);
    window.dispatchEvent(new Event("cart-changed"));
  }

  function remove(id: string) {
    update(id, -999);
  }

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault();
    setState("loading");
    const order = await submitOrder({ ...form, items });
    setOrderId(order.id);
    saveCart([]);
    window.dispatchEvent(new Event("cart-changed"));
    setState("done");
  }

  return (
    <>
      <SEO title="Enquiry Cart" description="Review your Prado Global material enquiry and submit it to our team for a quote." />
      <section className="section" style={{ paddingTop: 130 }}>
        <div className="container">
          <div className="eyebrow">Your Enquiry</div>
          <h1 className="section-title">Enquiry Cart</h1>
          {!ecom ? (
            <div className="card" style={{ padding: 60, textAlign: "center", marginTop: 30 }}>
              <h2 style={{ fontSize: 24, marginBottom: 10 }}>Enquiry cart is currently disabled</h2>
              <p style={{ color: "var(--muted)" }}>Please use the quote form and our team will assist you with pricing.</p>
              <Link to="/contact" className="btn btn-green mt-16">Request a Quote</Link>
            </div>
          ) : state === "done" ? (
            <div className="alert alert-success" style={{ maxWidth: 700, marginTop: 30, padding: 40 }}>
              <CheckCircle2 size={36} style={{ marginBottom: 14 }} />
              <h2 style={{ fontSize: 26, marginBottom: 8 }}>Enquiry submitted!</h2>
              <p>Your enquiry ID is <strong>{orderId}</strong>. Our team will contact you with pricing shortly.</p>
              <Link to="/products" className="btn btn-green mt-16">Continue Browsing</Link>
            </div>
          ) : items.length === 0 ? (
            <div className="card" style={{ padding: 60, textAlign: "center", marginTop: 30 }}>
              <h2 style={{ fontSize: 24, marginBottom: 10 }}>Your cart is empty</h2>
              <p style={{ color: "var(--muted)" }}>Add products from our catalogue to build your enquiry.</p>
              <Link to="/products" className="btn btn-green mt-16">Browse Products</Link>
            </div>
          ) : (
            <div className="grid-2 mt-16" style={{ alignItems: "start" }}>
              <div>
                <table className="table">
                  <thead><tr><th>Product</th><th>Qty</th><th>Unit</th><th></th></tr></thead>
                  <tbody>
                    {items.map((i) => (
                      <tr key={i.id}>
                        <td style={{ fontWeight: 700 }}>{i.name}</td>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <button onClick={() => update(i.id, -1)} style={{ border: "1px solid #ddd", background: "#fff", borderRadius: 6, width: 28, height: 28, cursor: "pointer" }}><Minus size={13} /></button>
                            <strong>{i.qty}</strong>
                            <button onClick={() => update(i.id, 1)} style={{ border: "1px solid #ddd", background: "#fff", borderRadius: 6, width: 28, height: 28, cursor: "pointer" }}><Plus size={13} /></button>
                          </div>
                        </td>
                        <td style={{ color: "var(--muted)" }}>{i.unit}</td>
                        <td><button onClick={() => remove(i.id)} style={{ border: "none", background: "none", color: "#c0392b", cursor: "pointer" }}><Trash2 size={16} /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p style={{ fontSize: 12, color: "var(--muted)", marginTop: 14 }}>Prices are quoted per project. Our team will send competitive pricing after reviewing your enquiry.</p>
              </div>
              <div className="form-card">
                <h2 style={{ fontSize: 22, marginBottom: 20 }}>Your Details</h2>
                <form onSubmit={placeOrder}>
                  <div className="field"><label>Full Name *</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" /></div>
                  <div className="field"><label>Email *</label><input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@company.com" /></div>
                  <div className="field"><label>Phone *</label><input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" /></div>
                  <div className="field"><label>Additional Details</label><textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Site location, timeline, specifications..." /></div>
                  <label style={{ display: "flex", gap: 9, alignItems: "flex-start", fontSize: 12, color: "var(--muted)", margin: "4px 0 16px", lineHeight: 1.6 }}>
                    <input type="checkbox" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} style={{ marginTop: 3 }} required />
                    <span>I agree to the <Link to="/privacy" target="_blank" style={{ color: "var(--green)", fontWeight: 700 }}>Privacy Policy</Link> and consent to being contacted about this enquiry.</span>
                  </label>
                  <button className="btn btn-primary" style={{ width: "100%" }} disabled={state === "loading"}>
                    {state === "loading" ? <><Loader2 size={18} className="spin" /> Submitting...</> : "Submit Enquiry"}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
