
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

import {
  Package,
  CalendarDays,
  ArrowRight,
  Wallet,
  MapPin,
  RefreshCw,
  CheckCircle2,
  Truck
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ReceiptButtons from "../components/ReceiptButtons";
import CheckPaymentStatus from "../components/CheckPaymentStatus";
import CancelOrder from "../components/CancelOrder";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8080/api"
).replace(/\/+$/, "");

const PLACEHOLDER_IMAGE =
  "https://placehold.co/100x120/f6f1e9/8c7553?text=Jewellery";

const money = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Date unavailable";
  }

  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
};

const getStatusLabel = (status) =>
  ({
    CONFIRMED: "Confirmed",
    SHIPPED: "Shipped",
    DELIVERED: "Delivered",
    CANCELLED: "Cancelled",
    CANCEL_REQUESTED: "Cancellation Requested",
    PAYMENT_REVIEW: "Payment Review",
    PENDING: "Pending"
  })[status] || "Pending";

export default function MyOrders() {
  const { cartCount } = useCart();
  const { token } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchOrders = useCallback(
    async (showLoading = true) => {
      const authToken =
        token || localStorage.getItem("aureliaToken");

      if (!authToken) {
        setOrders([]);
        setLoading(false);
        setRefreshing(false);
        setError("Please log in to view your orders.");
        return;
      }

      try {
        if (showLoading) {
          setLoading(true);
        } else {
          setRefreshing(true);
        }

        setError("");

        const response = await axios.get(
          `${API_BASE_URL}/orders/my-orders`,
          {
            headers: {
              Authorization: `Bearer ${authToken}`
            }
          }
        );

        setOrders(
          Array.isArray(response.data)
            ? response.data
            : []
        );
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load your orders."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token]
  );

  useEffect(() => {
    fetchOrders(true);
  }, [fetchOrders]);

  return (
    <>
      <Navbar cartCount={cartCount} />

      <main className="container aurelia-orders-container">

        {/* PAGE HEADER */}

        <div className="aurelia-orders-heading">
          <div>
            <span className="aurelia-section-kicker">
              YOUR AURELIA PURCHASES
            </span>

            <h1>My Orders</h1>

            <p>
              Follow your jewellery journey,
              track deliveries, manage orders,
              and access your receipts.
            </p>
          </div>

          <button
            type="button"
            className="aurelia-refresh-btn"
            onClick={() => fetchOrders(false)}
            disabled={loading || refreshing}
          >
            <RefreshCw size={17} />
            {refreshing
              ? "Refreshing..."
              : "Refresh Orders"}
          </button>
        </div>

        {/* LOADING / ERROR / EMPTY */}

        {loading ? (
          <div className="aurelia-empty-state">
            <div
              className="spinner-border"
              role="status"
            />
            <p className="mt-3">
              Loading your orders...
            </p>
          </div>
        ) : error ? (
          <div className="alert alert-danger">
            {error}
          </div>
        ) : orders.length === 0 ? (
          <div className="aurelia-empty-state">
            <Package size={44} />

            <h2>No orders yet</h2>

            <p>
              Your jewellery purchases will appear here.
            </p>

            <Link to="/" className="btn btn-dark">
              Explore Jewellery
            </Link>
          </div>
        ) : (
          <div className="aurelia-orders-list">

            {orders.map((order) => {
              const status = String(
                order.status || "PENDING"
              ).toUpperCase();

              const paymentStatus = String(
                order.paymentStatus || "PENDING"
              ).toUpperCase();

              const paymentMethod = String(
                order.paymentMethod || ""
              ).toUpperCase();

              const isCod = paymentMethod === "COD";
              const isPaid = paymentStatus === "PAID";
              const isCancelled = status === "CANCELLED";

              const canCancel =
                isCod &&
                !isPaid &&
                ["PENDING", "CONFIRMED"].includes(status);

              const canShowReceipt =
                !isCancelled && (isCod || isPaid);

              return (
                <article
                  className="aurelia-order-card"
                  key={order.id}
                >

                  {/* ORDER HEADER */}

                  <div className="aurelia-order-card-header">
                    <div>
                      <span className="aurelia-section-kicker">
                        PURCHASE DETAILS
                      </span>

                      <h2>Order #{order.id}</h2>

                      <p>
                        <CalendarDays size={15} />
                        {formatDate(order.orderDate)}
                      </p>
                    </div>

                    <div className="aurelia-order-header-actions">
                      <span
                        className={`aurelia-card-status ${
                          isCancelled
                            ? "is-cancelled"
                            : ""
                        }`}
                      >
                        <CheckCircle2 size={16} />
                        {getStatusLabel(status)}
                      </span>

                      {canCancel && (
                        <CancelOrder
                          order={order}
                          onCancelled={() =>
                            fetchOrders(false)
                          }
                        />
                      )}
                    </div>
                  </div>

                  {/* ORDER ITEMS */}

                  <div className="aurelia-order-card-body">
                    {(order.items || []).map(
                      (item, index) => (
                        <div
                          className="aurelia-line-item"
                          key={item.id ?? index}
                        >
                          <div className="aurelia-line-image">
                            <img
                              src={
                                item.product?.imageUrl ||
                                PLACEHOLDER_IMAGE
                              }
                              alt={
                                item.product?.name ||
                                "Jewellery"
                              }
                              onError={(event) => {
                                event.currentTarget.onerror = null;
                                event.currentTarget.src =
                                  PLACEHOLDER_IMAGE;
                              }}
                            />
                          </div>

                          <div className="aurelia-line-info">
                            <h3>
                              {item.product?.name ||
                                "Jewellery"}
                            </h3>

                            <p>
                              Quantity: {item.quantity}
                            </p>

                            <p>
                              Unit price:{" "}
                              {money(item.price)}
                            </p>
                          </div>

                          <strong className="aurelia-line-price">
                            {money(
                              Number(item.price || 0) *
                              Number(item.quantity || 0)
                            )}
                          </strong>
                        </div>
                      )
                    )}

                    {/* ORDER TOTAL */}

                    <div className="aurelia-total-bar">
                      <span>Total Order Amount</span>
                      <strong>
                        {money(order.totalAmount)}
                      </strong>
                    </div>

                    {/* PAYMENT AND DELIVERY */}

                    <div className="aurelia-order-meta-grid">
                      <div>
                        <span>
                          <Wallet size={16} />
                          Payment
                        </span>

                        <strong>
                          {isCod
                            ? "Cash on Delivery"
                            : order.paymentMethod || "-"}
                        </strong>

                        <small
                          className={
                            isPaid
                              ? "aurelia-text-paid"
                              : "aurelia-text-pending"
                          }
                        >
                          {isPaid
                            ? "Paid"
                            : isCancelled
                            ? "Cancelled"
                            : "Payment Pending"}
                        </small>
                      </div>

                      <div>
                        <span>
                          <MapPin size={16} />
                          Delivery
                        </span>

                        <strong>
                          {order.city}, {order.state}
                        </strong>

                        <small>{order.pincode}</small>
                      </div>
                    </div>

                    {/* ACTION BUTTONS */}

                    <div className="aurelia-order-actions">
                      <div className="aurelia-order-action-group">

                        {!isCancelled &&
                          !isCod &&
                          !isPaid && (
                            <CheckPaymentStatus
                              orderId={order.id}
                              onStatusUpdated={() =>
                                fetchOrders(false)
                              }
                            />
                          )}

                        {canShowReceipt && (
                          <ReceiptButtons
                            orderId={order.id}
                          />
                        )}

                        {/* NEW: TRACK ORDER */}

                        <Link
                          to={`/orders/${order.id}/tracking`}
                          className="btn btn-outline-dark btn-sm d-inline-flex align-items-center gap-2"
                        >
                          <Truck size={16} />
                          Track Order
                        </Link>
                      </div>

                      <Link
                        to={`/order-details/${order.id}`}
                        className="aurelia-details-link"
                      >
                        View Order Details
                        <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
