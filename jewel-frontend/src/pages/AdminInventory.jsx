
import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useCart } from "../context/CartContext";
import "../styles/Admin.css";

const API = (
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8080/api"
).replace(/\/+$/, "");

export default function AdminInventory() {
  const { cartCount } = useCart();
  const [products, setProducts] = useState([]);
  const [history, setHistory] = useState([]);
  const [productId, setProductId] = useState("");
  const [quantityChange, setQuantityChange] = useState("");
  const [reason, setReason] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const auth = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("aureliaToken")}`
    }
  });

  const load = async () => {
    setLoading(true);
    try {
      const [p, h] = await Promise.all([
        axios.get(`${API}/products`),
        axios.get(`${API}/admin/inventory/history`, auth())
      ]);
      setProducts(p.data);
      setHistory(h.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load inventory.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const adjust = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    const change = Number(quantityChange);
    if (!productId || !Number.isSafeInteger(change) || change === 0) {
      setError("Select a product and enter a non-zero whole number.");
      return;
    }
    if (!reason.trim()) {
      setError("Please provide a reason.");
      return;
    }

    setSaving(true);
    try {
      await axios.post(
        `${API}/admin/inventory/${productId}/adjust`,
        { quantityChange: change, reason: reason.trim() },
        auth()
      );
      setMessage("Stock updated and transaction recorded.");
      setQuantityChange("");
      setReason("");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Stock adjustment failed.");
    } finally {
      setSaving(false);
    }
  };

  const filtered = products.filter(p => {
    if (filter === "LOW") return p.stock > 0 && p.stock <= 5;
    if (filter === "OUT") return p.stock === 0;
    return true;
  });

  return (
    <>
      <Navbar cartCount={cartCount} />
      <main className="container aurelia-admin-page py-5">
        <div className="aurelia-admin-header">
          <div>
            <span className="aurelia-admin-kicker">AURELIA / STOCK</span>
            <h1>Inventory Management</h1>
            <p>Adjust stock and review manual stock movements.</p>
          </div>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}
        {message && <div className="alert alert-success">{message}</div>}

        <section className="aurelia-admin-panel mb-4">
          <h2>Adjust Stock</h2>
          <form onSubmit={adjust} className="row g-3 mt-2">
            <div className="col-md-6">
              <label className="form-label">Product</label>
              <select
                className="form-select"
                value={productId}
                onChange={e => setProductId(e.target.value)}
                required
              >
                <option value="">Select Product</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} (Available: {p.stock})
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-6">
              <label className="form-label">Quantity Change</label>
              <input
                className="form-control"
                type="number"
                step="1"
                value={quantityChange}
                onChange={e => setQuantityChange(e.target.value)}
                placeholder="+10 to add, -3 to remove"
                required
              />
            </div>

            <div className="col-12">
              <label className="form-label">Reason</label>
              <input
                className="form-control"
                value={reason}
                onChange={e => setReason(e.target.value)}
                placeholder="New shipment, damaged item, stock correction..."
                maxLength={300}
                required
              />
            </div>

            <div className="col-12">
              <button
                className="aurelia-admin-primary-btn"
                type="submit"
                disabled={saving}
              >
                {saving ? "Updating..." : "Update Stock"}
              </button>
            </div>
          </form>
        </section>

        <section className="aurelia-admin-panel mb-4">
          <div className="d-flex justify-content-between flex-wrap gap-3 mb-3">
            <h2>Current Inventory</h2>
            <select
              className="form-select"
              style={{ maxWidth: 200 }}
              value={filter}
              onChange={e => setFilter(e.target.value)}
            >
              <option value="ALL">All Products</option>
              <option value="LOW">Low Stock (1–5)</option>
              <option value="OUT">Out of Stock</option>
            </select>
          </div>

          {loading ? <p>Loading...</p> : (
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Stock</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(p => (
                    <tr key={p.id}>
                      <td>{p.name}</td>
                      <td>{p.category?.name}</td>
                      <td>{p.stock}</td>
                      <td>
                        {p.stock === 0
                          ? "Out of Stock"
                          : p.stock <= 5
                          ? "Low Stock"
                          : "Available"}
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr><td colSpan={4}>No products found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="aurelia-admin-panel">
          <h2>Stock Adjustment History</h2>
          <div className="table-responsive mt-3">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Product</th>
                  <th>Change</th>
                  <th>Before → After</th>
                  <th>Reason</th>
                  <th>Admin</th>
                </tr>
              </thead>
              <tbody>
                {history.map(h => (
                  <tr key={h.id}>
                    <td>{new Date(h.createdAt).toLocaleString("en-IN")}</td>
                    <td>{h.product?.name}</td>
                    <td>
                      {h.quantityChange > 0 ? "+" : ""}
                      {h.quantityChange}
                    </td>
                    <td>{h.previousStock} → {h.newStock}</td>
                    <td>{h.reason}</td>
                    <td>{h.adjustedBy}</td>
                  </tr>
                ))}
                {history.length === 0 && (
                  <tr>
                    <td colSpan={6}>No manual adjustments recorded yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
