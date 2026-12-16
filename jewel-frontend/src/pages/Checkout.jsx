
import { useEffect, useRef, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

import {
  Banknote,
  ShieldCheck,
  Truck,
  ShoppingBag,
} from "lucide-react";

import SavedAddressSelector from "../components/SavedAddressSelector";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8080/api";

export default function Checkout() {
  const {
    cart,
    cartCount,
    cartTotal,
    clearCart,
  } = useCart();

  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customerName: user?.name || "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submittingRef = useRef(false);

  // Update name when logged-in user becomes available.
  useEffect(() => {
    if (user?.name) {
      setForm((previous) => ({
        ...previous,
        customerName:
          previous.customerName || user.name,
      }));
    }
  }, [user?.name]);

  const formatPrice = (amount) => {
    return Number(amount || 0).toLocaleString(
      "en-IN",
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    );
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // PLACE CASH ON DELIVERY ORDER
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submittingRef.current) {
      return;
    }

    setError("");

    if (!cart || cart.length === 0) {
      setError("Your shopping bag is empty.");
      return;
    }

    const authToken =
      token || localStorage.getItem("aureliaToken");

    if (!authToken) {
      navigate("/login");
      return;
    }

    // Validate customer details.
    const customerName = form.customerName.trim();
    const phone = form.phone.trim();
    const address = form.address.trim();
    const city = form.city.trim();
    const state = form.state.trim();
    const pincode = form.pincode.trim();

    if (
      !customerName ||
      !phone ||
      !address ||
      !city ||
      !state ||
      !pincode
    ) {
      setError("Please fill in all delivery details.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError(
        "Please enter a valid 10-digit Indian mobile number."
      );
      return;
    }

    if (!/^\d{6}$/.test(pincode)) {
      setError(
        "Please enter a valid 6-digit PIN code."
      );
      return;
    }

    const items = cart.map((item) => ({
      productId: item.id,
      quantity: Number(item.quantity),
    }));

    if (
      items.some(
        (item) =>
          !Number.isInteger(item.quantity) ||
          item.quantity <= 0
      )
    ) {
      setError("Your cart contains an invalid quantity.");
      return;
    }

    const orderRequest = {
      customerName,
      phone,
      address,
      city,
      state,
      pincode,
      paymentMethod: "COD",
      items,
    };

    submittingRef.current = true;
    setLoading(true);

    try {
      // One request only: create COD order.
      const response = await axios.post(
        `${API_BASE_URL}/orders`,
        orderRequest,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      const order = response.data;

      if (!order?.id) {
        throw new Error(
          "Order response is missing an order ID."
        );
      }

      // Clear cart only after successful order creation.
      clearCart();

      navigate(`/order-details/${order.id}`, {
        replace: true,
        state: {
          orderPlaced: true,
          paymentMethod: "COD",
        },
      });
    } catch (err) {
      console.error(
        "COD order placement error:",
        err
      );

      const status = err.response?.status;

      if (status === 401) {
        setError(
          "Your session has expired. Please log in again."
        );
      } else if (status === 403) {
        setError(
          "Access denied. Please log in using a customer account."
        );
      } else {
        setError(
          err.response?.data?.message ||
          err.message ||
          "Unable to place your order. Please try again."
        );
      }
    } finally {
      setLoading(false);
      submittingRef.current = false;
    }
  };

  return (
    <>
      <Navbar cartCount={cartCount} />

      <main className="container py-5">
        {/* PAGE HEADER */}
        <div className="mb-5">
          <p className="text-uppercase text-muted small mb-2">
            AURELIA JEWELLERY
          </p>

          <h2 className="fw-bold mb-2">
            Secure Checkout
          </h2>

          <p className="text-muted">
            Complete your order with Cash on Delivery.
            No online payment is required.
          </p>
        </div>

        {cart.length === 0 ? (
          <div className="text-center py-5">
            <ShoppingBag
              size={48}
              className="text-muted mb-3"
            />

            <h4>Your shopping bag is empty.</h4>

            <p className="text-muted">
              Explore our jewellery collection
              and find something beautiful.
            </p>

            <Link
              to="/"
              className="btn btn-dark mt-3"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="row g-5">

            <SavedAddressSelector
              token={token}
              onSelect={(address) => {
                setFormData((previous) => ({
                  ...previous,
                  ...address
                }));
              }}
            />
            {/* DELIVERY DETAILS */}
            <div className="col-lg-7">
              <h4 className="mb-3">
                Delivery Details
              </h4>

              <form onSubmit={handleSubmit}>
                {[
                  ["customerName", "Full Name"],
                  ["phone", "Mobile Number"],
                  ["address", "Full Address"],
                  ["city", "City"],
                  ["state", "State"],
                  ["pincode", "PIN Code"],
                ].map(([name, label]) => (
                  <div
                    className="mb-3"
                    key={name}
                  >
                    <label
                      className="form-label"
                      htmlFor={name}
                    >
                      {label}
                    </label>

                    <input
                      id={name}
                      className="form-control"
                      name={name}
                      value={form[name]}
                      onChange={handleChange}
                      type={
                        name === "phone" ||
                          name === "pincode"
                          ? "tel"
                          : "text"
                      }
                      maxLength={
                        name === "phone"
                          ? 10
                          : name === "pincode"
                            ? 6
                            : undefined
                      }
                      required
                      disabled={loading}
                    />
                  </div>
                ))}

                {/* PAYMENT METHOD */}
                <div className="mt-4 mb-4">
                  <h5 className="fw-bold mb-3">
                    Payment Method
                  </h5>

                  <div className="card border-dark">
                    <div className="card-body">
                      <div className="d-flex align-items-start gap-3">
                        <Banknote
                          size={28}
                          className="text-success"
                        />

                        <div className="flex-grow-1">
                          <h6 className="fw-bold mb-1">
                            Cash on Delivery
                          </h6>

                          <p className="text-muted small mb-0">
                            Pay when your jewellery
                            is delivered to your address.
                          </p>
                        </div>

                        <input
                          type="radio"
                          checked
                          readOnly
                          aria-label="Cash on Delivery selected"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* ERROR */}
                {error && (
                  <div
                    className="alert alert-danger"
                    role="alert"
                  >
                    {error}
                  </div>
                )}

                {/* PLACE ORDER BUTTON */}
                <button
                  type="submit"
                  className="btn btn-dark w-100 mt-3 py-3"
                  disabled={loading}
                >
                  {loading
                    ? "Placing Your Order..."
                    : `Place Order — ₹${formatPrice(
                      cartTotal
                    )}`}
                </button>

                <p className="text-muted small text-center mt-3 d-flex justify-content-center align-items-center gap-2">
                  <ShieldCheck size={17} />
                  Secure order placement. Pay on delivery.
                </p>
              </form>
            </div>

            {/* ORDER SUMMARY */}
            <div className="col-lg-5">
              <div className="card border-0 shadow-sm">
                <div className="card-body p-4">
                  <h4 className="mb-4">
                    Order Summary
                  </h4>

                  {cart.map((item) => (
                    <div
                      key={item.id}
                      className="d-flex justify-content-between gap-3 mb-3"
                    >
                      <div>
                        <span className="fw-semibold">
                          {item.name}
                        </span>

                        <p className="text-muted small mb-0">
                          Quantity: {item.quantity}
                        </p>
                      </div>

                      <strong>
                        ₹
                        {formatPrice(
                          Number(item.price) *
                          Number(item.quantity)
                        )}
                      </strong>
                    </div>
                  ))}

                  <hr />

                  <div className="d-flex justify-content-between mb-3">
                    <span>Total Items</span>
                    <strong>{cartCount}</strong>
                  </div>

                  <div className="d-flex justify-content-between mb-3">
                    <span>Payment Method</span>
                    <strong>
                      Cash on Delivery
                    </strong>
                  </div>

                  <hr />

                  <div className="d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">
                      Total Amount
                    </h5>

                    <h5 className="fw-bold mb-0">
                      ₹{formatPrice(cartTotal)}
                    </h5>
                  </div>

                  <div className="bg-light rounded p-3 mt-4">
                    <p className="mb-2 d-flex align-items-center gap-2">
                      <Truck size={18} />
                      <strong>
                        Pay on Delivery
                      </strong>
                    </p>

                    <p className="text-muted small mb-0">
                      Your order will be confirmed
                      after placement, subject to
                      product availability.
                      No payment will be collected now.
                    </p>
                  </div>

                  <p className="text-muted small mt-3 mb-0">
                    Final prices and stock availability
                    are verified by our backend.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
