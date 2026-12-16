
import { useState } from "react";
import axios from "axios";
import { X, AlertTriangle, Loader2 } from "lucide-react";

import { useAuth } from "../context/AuthContext";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8080/api";

export default function CancelOrder({
  order,
  onCancelled,
}) {
  const { token } = useAuth();

  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!order) return null;

  const status = String(
    order.status || ""
  ).toUpperCase();

  const paymentStatus = String(
    order.paymentStatus || "PENDING"
  ).toUpperCase();

  const paymentMethod = String(
    order.paymentMethod || ""
  ).toUpperCase();

  const canCancel =
    paymentMethod === "COD" &&
    ["PENDING", "CONFIRMED"].includes(status) &&
    paymentStatus === "PENDING";

  if (!canCancel) return null;

  const handleCancel = async () => {
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const authToken =
        token || localStorage.getItem("aureliaToken");

      if (!authToken) {
        throw new Error("Please log in again.");
      }

      const response = await axios.put(
        `${API_BASE_URL}/orders/${order.id}/cancel`,
        {},
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      setConfirming(false);

      if (onCancelled) {
        await onCancelled(response.data);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to cancel order."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Top-right cancel icon */}
      <button
        type="button"
        className="aurelia-cancel-icon-btn"
        title="Cancel Order"
        aria-label={`Cancel order ${order.id}`}
        onClick={() => {
          setError("");
          setConfirming(true);
        }}
      >
        <X size={18} strokeWidth={2.2} />
      </button>

      {/* Confirmation modal */}
      {confirming && (
        <div className="cancel-order-overlay">
          <div
            className="cancel-order-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={`cancel-title-${order.id}`}
          >
            <div className="aurelia-cancel-warning">
              <AlertTriangle size={28} />
            </div>

            <h4 id={`cancel-title-${order.id}`}>
              Cancel Order #{order.id}?
            </h4>

            <p>
              Are you sure you want to cancel this order?
              The reserved product stock will be restored.
            </p>

            {error && (
              <div className="alert alert-danger">
                {error}
              </div>
            )}

            <div className="aurelia-cancel-modal-actions">
              <button
                type="button"
                className="btn btn-outline-secondary"
                disabled={loading}
                onClick={() => setConfirming(false)}
              >
                Keep Order
              </button>

              <button
                type="button"
                className="btn btn-danger"
                disabled={loading}
                onClick={handleCancel}
              >
                {loading ? (
                  <>
                    <Loader2
                      size={16}
                      className="receipt-spinner"
                    />
                    Cancelling...
                  </>
                ) : (
                  "Yes, Cancel Order"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
