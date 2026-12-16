
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";

import { ArrowLeft, RefreshCw } from "lucide-react";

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

export default function TrackOrder() {
  const { orderId } = useParams();
  const { token } = useAuth();
  const { cartCount } = useCart();

  const [tracking, setTracking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadTracking = async () => {
    setLoading(true);
    setError("");

    try {
      const authToken =
        token || localStorage.getItem("aureliaToken");

      const response = await axios.get(
        `${API}/orders/${orderId}/tracking`,
        {
          headers: {
            Authorization: `Bearer ${authToken}`
          }
        }
      );

      setTracking(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load order tracking."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTracking();
  }, [orderId, token]);

  return (
    <>
      <Navbar cartCount={cartCount} />

      <main className="container aurelia-admin-page">
        <div className="aurelia-admin-header">
          <div>
            <span className="aurelia-admin-kicker">
              AURELIA / MY ORDERS
            </span>

            <h1>Track Order #{orderId}</h1>

            <p>
              Follow your jewellery order from
              confirmation to delivery.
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
          to="/my-orders"
          className="aurelia-admin-text-link mb-4"
        >
          <ArrowLeft size={17} />
          Back to My Orders
        </Link>

        {error && (
          <div className="alert alert-danger mt-3">
            {error}
          </div>
        )}

        <section className="aurelia-track-page-content mt-4">
          {loading ? (
            <p>Loading tracking details...</p>
          ) : tracking ? (
            <OrderTrackingTimeline
              tracking={tracking}
            />
          ) : (
            <p>Tracking details unavailable.</p>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}
