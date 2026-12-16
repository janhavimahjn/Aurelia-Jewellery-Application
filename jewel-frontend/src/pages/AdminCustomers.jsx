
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

const money = value =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

export default function AdminCustomers() {
  const { cartCount } = useCart();
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [error, setError] = useState("");

  const auth = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("aureliaToken")}`
    }
  });

  useEffect(() => {
    axios.get(`${API}/admin/customers`, auth())
      .then(res => setCustomers(res.data))
      .catch(err => setError(
        err.response?.data?.message || "Unable to load customers."
      ))
      .finally(() => setLoading(false));
  }, []);

  const viewOrders = async customer => {
    setSelected(customer);
    setOrders([]);
    setLoadingOrders(true);
    setError("");

    try {
      const res = await axios.get(
        `${API}/admin/customers/${customer.id}/orders`,
        auth()
      );
      setOrders(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load orders.");
    } finally {
      setLoadingOrders(false);
    }
  };

  const filtered = customers.filter(c =>
    `${c.name} ${c.email} ${c.phone || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <>
      <Navbar cartCount={cartCount} />
      <main className="container aurelia-admin-page py-5">
        <div className="aurelia-admin-header">
          <div>
            <span className="aurelia-admin-kicker">
              AURELIA / CUSTOMERS
            </span>
            <h1>Customer Management</h1>
            <p>View registered customers and their orders.</p>
          </div>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <section className="aurelia-admin-panel mb-4">
          <div className="d-flex justify-content-between flex-wrap gap-3 mb-3">
            <h2>Registered Customers ({customers.length})</h2>
            <input
              className="form-control"
              style={{ maxWidth: 300 }}
              placeholder="Search name, email or phone..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {loading ? <p>Loading customers...</p> : (
            <div className="table-responsive">
              <table className="table align-middle">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Joined</th>
                    <th>Orders</th>
                    <th>Paid Total</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(c => (
                    <tr key={c.id}>
                      <td>{c.name}</td>
                      <td>{c.email}</td>
                      <td>{c.phone || "—"}</td>
                      <td>
                        {c.createdAt
                          ? new Date(c.createdAt).toLocaleDateString("en-IN")
                          : "—"}
                      </td>
                      <td>{c.totalOrders}</td>
                      <td>{money(c.totalSpent)}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-dark"
                          onClick={() => viewOrders(c)}
                        >
                          View Orders
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr><td colSpan={7}>No customers found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {selected && (
          <section className="aurelia-admin-panel">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h2>{selected.name}'s Orders</h2>
                <p className="text-muted">{selected.email}</p>
              </div>
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => setSelected(null)}
              >
                Close
              </button>
            </div>

            {loadingOrders ? <p>Loading orders...</p> : (
              <div className="table-responsive">
                <table className="table align-middle">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Date</th>
                      <th>Status</th>
                      <th>Payment</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map(order => (
                      <tr key={order.id}>
                        <td>#{order.id}</td>
                        <td>
                          {order.orderDate
                            ? new Date(order.orderDate).toLocaleDateString("en-IN")
                            : "—"}
                        </td>
                        <td>{order.status}</td>
                        <td>{order.paymentStatus}</td>
                        <td>{money(order.totalAmount)}</td>
                      </tr>
                    ))}
                    {orders.length === 0 && (
                      <tr>
                        <td colSpan={5}>No orders found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
