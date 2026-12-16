
import { useState } from "react";
import axios from "axios";
import { RefreshCw } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8080/api";

export default function CheckPaymentStatus({
  orderId,
  onStatusUpdated,
}) {
  const { token } = useAuth();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const checkStatus = async () => {
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const authToken =
        token || localStorage.getItem("aureliaToken");

      const response = await axios.get(
        `${API_BASE_URL}/orders/payment-status/${orderId}`,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      const data = response.data;

      setMessage(
        `Order: ${data.orderStatus} | ` +
        `Payment: ${data.paymentStatus} | ` +
        `Method: ${data.paymentMethod}`
      );

      if (onStatusUpdated) {
        await onStatusUpdated(data);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to check payment status."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-2">
      <button
        type="button"
        className="btn btn-outline-dark d-inline-flex align-items-center gap-2"
        onClick={checkStatus}
        disabled={loading}
      >
        <RefreshCw size={16} />
        {loading
          ? "Checking..."
          : "Check Payment Status"}
      </button>

      {message && (
        <p className="text-success small mt-2 mb-0">
          {message}
        </p>
      )}

      {error && (
        <p className="text-danger small mt-2 mb-0">
          {error}
        </p>
      )}
    </div>
  );
}
