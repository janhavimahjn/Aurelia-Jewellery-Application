
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";

import {
  ArrowLeft,
  Save,
  RefreshCw
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import OrderTrackingTimeline from "../components/OrderTrackingTimeline";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

import "../styles/Admin.css";
import "../styles/OrderTracking.css";

const API = (
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8080/api"
).replace(/\/+$/, "");

const statuses = [
  "PLACED",
  "CONFIRMED",
  "PACKED",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED"
];

export default function AdminOrderTracking() {
  const { orderId } = useParams();
  const { token } = useAuth();
  const { cartCount } = useCart();

  const [tracking, setTracking] = useState(null);
  const [form, setForm] = useState({
    status: "PLACED",
    note: "",
    courierName: "",
    trackingNumber: "",
    estimatedDelivery: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const config = () => ({
    headers: {
      Authorization: `Bearer ${
        token || localStorage.getItem("aureliaToken")
      }`
    }
  });

  const loadTracking = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await axios.get(
        `${API}/orders/admin/${orderId}/tracking`,
        config()
      );

      const data = response.data;
      setTracking(data);

      setForm({
        status: data.status,
        note: "",
        courierName: data.courierName || "",
        trackingNumber: data.trackingNumber || "",
        estimatedDelivery:
          data.estimatedDelivery
            ? data.estimatedDelivery.slice(0, 16)
            : ""
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load tracking."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTracking();
  }, [orderId, token]);

  const updateForm = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const saveTracking = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await axios.put(
        `${API}/orders/admin/${orderId}/tracking`,
        {
          ...form,
          estimatedDelivery:
            form.estimatedDelivery || null
        },
        config()
      );

      setTracking(response.data);
      setSuccess("Tracking updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update tracking. Check order status."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Navbar cartCount={cartCount} />

      <main className="container aurelia-admin-page">
        <div className="aurelia-admin-header">
          <div>
            <span className="aurelia-admin-kicker">
              AURELIA / ADMINISTRATION
            </span>

            <h1>Order Tracking #{orderId}</h1>

            <p>
              Update shipping progress and courier details.
            </p>
          </div>

          <button
            className="aurelia-admin-outline-btn"
            onClick={loadTracking}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        <Link
          to="/admin/orders"
          className="aurelia-admin-text-link mb-4"
        >
          <ArrowLeft size={17} />
          Back to Orders
        </Link>

        {error && (
          <div className="alert alert-danger mt-3">
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success mt-3">
            {success}
          </div>
        )}

        {loading ? (
          <div className="aurelia-admin-empty">
            Loading tracking...
          </div>
        ) : tracking ? (
          <>
            <section className="aurelia-admin-panel mt-4 mb-4">
              <h3>Update Tracking</h3>

              <form onSubmit={saveTracking}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">
                      Tracking Status
                    </label>

                    <select
                      name="status"
                      className="form-select"
                      value={form.status}
                      onChange={updateForm}
                      disabled={
                        ["DELIVERED", "CANCELLED"]
                          .includes(tracking.status)
                      }
                    >
                      {statuses.map((status) => (
                        <option
                          key={status}
                          value={status}
                        >
                          {status.replaceAll("_", " ")}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">
                      Courier Name
                    </label>

                    <input
                      name="courierName"
                      className="form-control"
                      value={form.courierName}
                      onChange={updateForm}
                      placeholder="e.g. Blue Dart"
                      maxLength={255}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">
                      Tracking Number
                    </label>

                    <input
                      name="trackingNumber"
                      className="form-control"
                      value={form.trackingNumber}
                      onChange={updateForm}
                      maxLength={255}
                    />
                  </div>

                  <div className="col-md-6">
                    <label className="form-label">
                      Estimated Delivery
                    </label>

                    <input
                      type="datetime-local"
                      name="estimatedDelivery"
                      className="form-control"
                      value={form.estimatedDelivery}
                      onChange={updateForm}
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label">
                      Update Note
                    </label>

                    <textarea
                      name="note"
                      className="form-control"
                      rows={3}
                      value={form.note}
                      onChange={updateForm}
                      placeholder="e.g. Package dispatched from Pune warehouse"
                      maxLength={500}
                    />
                  </div>

                  <div className="col-12">
                    <button
                      className="aurelia-admin-primary-btn"
                      type="submit"
                      disabled={
                        saving ||
                        ["DELIVERED", "CANCELLED"]
                          .includes(tracking.status)
                      }
                    >
                      <Save size={17} />
                      {saving ? "Saving..." : "Save Tracking"}
                    </button>
                  </div>
                </div>
              </form>
            </section>

            <section className="aurelia-admin-panel">
              <h3>Delivery Timeline</h3>

              <OrderTrackingTimeline
                tracking={tracking}
              />
            </section>
          </>
        ) : null}
      </main>

      <Footer />
    </>
  );
}
