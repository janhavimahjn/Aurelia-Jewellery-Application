
import {
  Check,
  Package,
  PackageCheck,
  Truck,
  MapPin,
  Gift,
  XCircle,
  Clock,
  CalendarDays,
  Hash
} from "lucide-react";

import "../styles/OrderTracking.css";

const steps = [
  { status: "PLACED", label: "Order Placed", icon: Gift },
  { status: "CONFIRMED", label: "Confirmed", icon: Check },
  { status: "PACKED", label: "Packed", icon: Package },
  { status: "SHIPPED", label: "Shipped", icon: Truck },
  {
    status: "OUT_FOR_DELIVERY",
    label: "Out for Delivery",
    icon: MapPin
  },
  {
    status: "DELIVERED",
    label: "Delivered",
    icon: PackageCheck
  }
];

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Not available"
    : date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
};

const formatStatus = (status) =>
  String(status || "PLACED").replaceAll("_", " ");

export default function OrderTrackingTimeline({ tracking }) {
  if (!tracking) return null;

  const cancelled = tracking.status === "CANCELLED";

  const currentIndex = steps.findIndex(
    (step) => step.status === tracking.status
  );

  const history = tracking.history || [];

  return (
    <div className="aurelia-track-layout">

      {/* HEADER */}

      <div className="aurelia-track-summary">
        <div>
          <span className="aurelia-track-kicker">
            DELIVERY INFORMATION
          </span>

          <h2>Order #{tracking.orderId}</h2>

          <p>
            Track your jewellery delivery every step
            of the way.
          </p>
        </div>

        <span
          className={`aurelia-track-badge ${
            cancelled ? "cancelled" : ""
          }`}
        >
          {formatStatus(tracking.status)}
        </span>
      </div>

      {/* SHIPPING DETAILS */}

      <div className="aurelia-track-info-grid">

        <div className="aurelia-track-info-card">
          <div className="aurelia-track-info-icon">
            <Truck size={21} />
          </div>
          <span>Courier Partner</span>
          <strong>
            {tracking.courierName || "Not assigned"}
          </strong>
        </div>

        <div className="aurelia-track-info-card">
          <div className="aurelia-track-info-icon">
            <Hash size={21} />
          </div>
          <span>Tracking Number</span>
          <strong>
            {tracking.trackingNumber || "Not available"}
          </strong>
        </div>

        <div className="aurelia-track-info-card">
          <div className="aurelia-track-info-icon">
            <CalendarDays size={21} />
          </div>
          <span>Estimated Delivery</span>
          <strong>
            {formatDate(tracking.estimatedDelivery)}
          </strong>
        </div>
      </div>

      {/* DELIVERY PROGRESS */}

      <section className="aurelia-track-section">
        <div className="aurelia-track-section-header">
          <h3>Delivery Journey</h3>
          <p>Your order's current delivery progress</p>
        </div>

        {cancelled ? (
          <div className="aurelia-track-cancelled">
            <XCircle size={24} />
            <div>
              <strong>Order Cancelled</strong>
              <p>
                This order has been cancelled.
              </p>
            </div>
          </div>
        ) : (
          <div className="aurelia-track-timeline">
            {steps.map((step, index) => {
              const Icon = step.icon;

              const completed = index < currentIndex;
              const active = index === currentIndex;
              const reached = completed || active;

              const event = [...history]
                .reverse()
                .find(
                  (item) => item.status === step.status
                );

              return (
                <div
                  key={step.status}
                  className={`aurelia-track-step ${
                    completed ? "completed" : ""
                  } ${active ? "active" : ""}`}
                >
                  <div className="aurelia-track-step-marker">
                    {completed ? (
                      <Check size={19} />
                    ) : (
                      <Icon size={19} />
                    )}
                  </div>

                  <div className="aurelia-track-step-content">
                    <div className="aurelia-track-step-heading">
                      <strong>{step.label}</strong>

                      {active && (
                        <span className="aurelia-track-current">
                          Current
                        </span>
                      )}
                    </div>

                    <small>
                      {event?.createdAt
                        ? formatDate(event.createdAt)
                        : reached
                        ? "Completed"
                        : "Upcoming"}
                    </small>

                    {event?.note && (
                      <p>{event.note}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* TRACKING HISTORY */}

      <section className="aurelia-track-section">
        <div className="aurelia-track-section-header">
          <h3>Tracking Updates</h3>
          <p>Latest updates about your order</p>
        </div>

        {history.length === 0 ? (
          <div className="aurelia-track-empty">
            <Clock size={25} />
            <p>No tracking updates yet.</p>
          </div>
        ) : (
          <div className="aurelia-track-history">
            {[...history].reverse().map((event, index) => (
              <div
                className="aurelia-track-history-row"
                key={index}
              >
                <div className="aurelia-track-history-icon">
                  <Check size={16} />
                </div>

                <div className="aurelia-track-history-content">
                  <strong>
                    {formatStatus(event.status)}
                  </strong>

                  <p>{event.note || "Status updated"}</p>
                </div>

                <span>
                  {formatDate(event.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
