
import { useState } from "react";
import { Banknote } from "lucide-react";

export default function RetryPayment({ order }) {
  const [showInfo, setShowInfo] = useState(false);

  if (!order) return null;

  if (
    order.paymentMethod?.toUpperCase() !== "COD" ||
    order.paymentStatus?.toUpperCase() === "PAID" ||
    order.status?.toUpperCase() === "CANCELLED"
  ) {
    return null;
  }

  return (
    <div className="mt-2">
      <button
        type="button"
        className="btn btn-outline-success d-inline-flex align-items-center gap-2"
        onClick={() => setShowInfo(!showInfo)}
      >
        <Banknote size={17} />
        Cash on Delivery
      </button>

      {showInfo && (
        <div className="alert alert-info mt-2 mb-0">
          Your order is confirmed for Cash on Delivery.
          Please pay ₹
          {Number(order.totalAmount || 0)
            .toLocaleString("en-IN", {
              minimumFractionDigits: 2,
            })}
          {" "}when your order is delivered.
        </div>
      )}
    </div>
  );
}
