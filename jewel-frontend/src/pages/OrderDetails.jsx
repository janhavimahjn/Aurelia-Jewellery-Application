
import { useCallback, useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";

import {
  ArrowLeft,
  Check,
  CheckCircle2,
  MapPin,
  Package,
  Truck,
  House,
  Wallet,
  ShieldCheck,
  CalendarDays,
  Phone,
  FileText,
  RefreshCw,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ReceiptButtons from "../components/ReceiptButtons";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8080/api"
).replace(/\/+$/, "");

const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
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
    minute: "2-digit",
  });
};

const statusLabel = (status) =>
  ({
    CONFIRMED: "Confirmed",
    SHIPPED: "Shipped",
    DELIVERED: "Delivered",
    CANCELLED: "Cancelled",
    PENDING: "Pending",
    PAYMENT_REVIEW: "Payment Review",
    CANCEL_REQUESTED: "Cancellation Requested",
  })[status] || status || "Pending";

const steps = [
  { label: "Confirmed", icon: CheckCircle2 },
  { label: "Shipped", icon: Truck },
  { label: "Delivered", icon: House },
];

const getRequestError = (err) => {
  if (err.response) {
    const status = err.response.status;

    if (status === 401) {
      return "Your session has expired. Please log in again.";
    }

    if (status === 403) {
      return "You do not have permission to view this order.";
    }

    if (status === 404) {
      return "Order not found.";
    }

    const message = err.response.data?.message;

    return (
      message ||
      `Unable to load order details. Server returned ${status}.`
    );
  }

  if (err.code === "ECONNABORTED") {
    return "The server took too long to respond.";
  }

  if (err.request) {
    return "Cannot connect to the server. Check that Spring Boot is running and the API URL is correct.";
  }

  return err.message || "Unable to load order details.";
};

export default function OrderDetails() {
  const { orderId } = useParams();

  const { token } = useAuth();
  const { cartCount } = useCart();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const fetchOrder = useCallback(async (signal) => {
    const authToken =
      token || localStorage.getItem("aureliaToken");

    if (!authToken) {
      throw new Error("Please log in to view your order.");
    }

    if (!orderId || !/^\d+$/.test(orderId)) {
      throw new Error("Invalid order ID.");
    }

    const url = `${API_BASE_URL}/orders/${orderId}`;

    console.log("Fetching order:", url);

    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${authToken}`,
        Accept: "application/json",
      },
      timeout: 15000,
      signal,
    });

    return response.data;
  }, [orderId, token]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function loadOrder() {
      setLoading(true);
      setError("");
      setOrder(null);

      try {
        const data = await fetchOrder(controller.signal);

        if (active) {
          setOrder(data);
        }
      } catch (err) {
        if (!active || axios.isCancel(err)) return;

        console.error("Order details error:", err);

        setError(getRequestError(err));
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadOrder();

    return () => {
      active = false;
      controller.abort();
    };
  }, [fetchOrder, retryCount]);

  const status = String(
    order?.status || "PENDING"
  ).toUpperCase();

  const paymentStatus = String(
    order?.paymentStatus || "PENDING"
  ).toUpperCase();

  const paymentMethod = String(
    order?.paymentMethod || ""
  ).toUpperCase();

  const isCod = paymentMethod === "COD";
  const isPaid = paymentStatus === "PAID";
  const isCancelled = status === "CANCELLED";

  const canShowReceipt =
    Boolean(order) && !isCancelled && (isCod || isPaid);

  const currentStep =
    status === "DELIVERED"
      ? 2
      : status === "SHIPPED"
        ? 1
        : status === "CONFIRMED"
          ? 0
          : -1;


  return (
    <>
      <Navbar cartCount={cartCount} />

      <main className="container aurelia-details-container">
        <Link to="/my-orders" className="aurelia-back-link">
          <ArrowLeft size={17} />
          Back to My Orders
        </Link>

        {loading ? (
          <div className="aurelia-empty-state">
            <div className="spinner-border" role="status" />
            <p className="mt-3">Loading your order...</p>
          </div>
        ) : error ? (
          <div className="aurelia-empty-state">
            <h3>Unable to load order</h3>
            <p>{error}</p>
            <button
              className="aurelia-primary-btn"
              onClick={() => setRetryCount((count) => count + 1)}
            >
              Try Again
            </button>
          </div>
        ) : order ? (
          <div className="aurelia-detail-shell">

            {/* ORDER HEADER */}
            <header className="aurelia-detail-hero">
              <div className="aurelia-hero-top">
                <span className="aurelia-overline">
                  AURELIA / ORDER DETAILS
                </span>
                <span className={`aurelia-status-pill ${isCancelled ? "is-cancelled" : ""}`}>
                  <CheckCircle2 size={16} />
                  {statusLabel(status)}
                </span>
              </div>

              <div className="aurelia-hero-content">
                <div>
                  <h1>Order #{order.id}</h1>
                  <p>
                    <CalendarDays size={16} />
                    {formatDate(order.orderDate)}
                  </p>
                </div>
                <div className="aurelia-hero-total">
                  <span>ORDER TOTAL</span>
                  <strong>{money(order.totalAmount)}</strong>
                </div>
              </div>
            </header>

            <div className="aurelia-detail-content">

              {/* TRACKING */}
              <section className="aurelia-detail-section">
                <div className="aurelia-section-top">
                  <div>
                    <span className="aurelia-section-kicker">
                      DELIVERY JOURNEY
                    </span>
                    <h2>Track Your Order</h2>
                  </div>
                  <span className="aurelia-muted-label">
                    {statusLabel(status)}
                  </span>
                </div>

                {isCancelled ? (
                  <div className="aurelia-cancel-message">
                    This order has been cancelled.
                  </div>
                ) : (
                  <div className="aurelia-timeline">
                    {steps.map((step, index) => {
                      const Icon = step.icon;
                      const completed = index <= currentStep;

                      return (
                        <div
                          className={`aurelia-timeline-step ${completed ? "is-complete" : ""}`}
                          key={step.label}
                        >
                          <div className="aurelia-timeline-circle">
                            {index < currentStep ? (
                              <Check size={20} />
                            ) : (
                              <Icon size={20} />
                            )}
                          </div>
                          <span>{step.label}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* PRODUCTS */}
              <section className="aurelia-detail-section">
                <div className="aurelia-section-top">
                  <div>
                    <span className="aurelia-section-kicker">
                      YOUR SELECTION
                    </span>
                    <h2>Ordered Jewellery</h2>
                  </div>
                  <span className="aurelia-muted-label">
                    {order.items?.length || 0} products
                  </span>
                </div>

                {(order.items || []).map((item, index) => {
                  const product = item.product || {};
                  const quantity = Number(item.quantity || 0);

                  return (
                    <div className="aurelia-line-item" key={item.id ?? index}>
                      <div className="aurelia-line-image">
                        {product.imageUrl ? (
                          <img src={product.imageUrl} alt={product.name || "Jewellery"} />
                        ) : (
                          <Package size={28} />
                        )}
                      </div>

                      <div className="aurelia-line-info">
                        <h3>{product.name || "Jewellery"}</h3>
                        <p>Quantity: {quantity}</p>
                        <p>Unit price: {money(item.price)}</p>
                      </div>

                      <strong className="aurelia-line-price">
                        {money(Number(item.price || 0) * quantity)}
                      </strong>
                    </div>
                  );
                })}

                <div className="aurelia-total-bar">
                  <span>Total Order Amount</span>
                  <strong>{money(order.totalAmount)}</strong>
                </div>
              </section>

              {/* DELIVERY AND PAYMENT */}
              <section className="aurelia-detail-section">
                <div className="aurelia-info-grid">

                  <div className="aurelia-info-card">
                    <div className="aurelia-info-heading">
                      <MapPin size={20} />
                      <h2>Delivery Address</h2>
                    </div>
                    <strong>{order.customerName}</strong>
                    <p>{order.address}</p>
                    <p>{order.city}, {order.state} - {order.pincode}</p>
                    <p className="aurelia-phone-line">
                      <Phone size={15} />
                      {order.phone}
                    </p>
                  </div>

                  <div className="aurelia-info-card">
                    <div className="aurelia-info-heading">
                      <Wallet size={20} />
                      <h2>Payment Details</h2>
                    </div>

                    <div className="aurelia-info-row">
                      <span>Payment Method</span>
                      <strong>
                        {isCod ? "Cash on Delivery" : order.paymentMethod || "-"}
                      </strong>
                    </div>

                    <div className="aurelia-info-row">
                      <span>Payment Status</span>
                      <strong className={isPaid ? "aurelia-text-paid" : "aurelia-text-pending"}>
                        {isPaid ? "Paid" : isCancelled ? "Order Cancelled" : "Payment Pending"}
                      </strong>
                    </div>
                  </div>

                </div>
              </section>

              {/* COD NOTICE */}
              {isCod && !isPaid && !isCancelled && (
                <div className="aurelia-delivery-notice">
                  <ShieldCheck size={23} />
                  <div>
                    <strong>Pay when your jewellery arrives</strong>
                    <p>
                      Please pay {money(order.totalAmount)} on delivery.
                      No online payment is required.
                    </p>
                  </div>
                </div>
              )}

              {/* RECEIPT */}
              <section className="aurelia-detail-section aurelia-receipt-section">
                <div className="aurelia-section-top">
                  <div>
                    <span className="aurelia-section-kicker">
                      YOUR DOCUMENTS
                    </span>
                    <h2>
                      <FileText size={20} />
                      Order Receipt
                    </h2>
                  </div>
                  <span className="aurelia-muted-label">
                    {isPaid ? "Payment Received" : "Order Record"}
                  </span>
                </div>

                <p className="aurelia-receipt-description">
                  {isPaid
                    ? "Your payment receipt is ready to view or download."
                    : "Keep a copy of your order details for your records."}
                </p>

                {canShowReceipt ? (
                  <ReceiptButtons orderId={order.id} />
                ) : (
                  <p className="aurelia-muted-label">
                    Receipt unavailable for this order.
                  </p>
                )}
              </section>

            </div>
          </div>
        ) : null}
      </main>

      <Footer />
    </>
  );

}
