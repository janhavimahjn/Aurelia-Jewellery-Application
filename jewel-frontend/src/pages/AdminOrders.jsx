
import {
  useCallback,
  useEffect,
  useMemo,
  useState
} from "react";

import { Link } from "react-router-dom";
import axios from "axios";

import {
  ShoppingBag,
  Wallet,
  Truck,
  PackageCheck,
  Search,
  RefreshCw,
  CalendarDays,
  MapPin,
  Banknote,
  CheckCircle2,
  XCircle,
  ClipboardList
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const API = (
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8080/api"
).replace(/\/+$/, "");

const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;

const formatDate = (date) => {
  if (!date) return "-";

  const parsed = new Date(date);

  return Number.isNaN(parsed.getTime())
    ? "-"
    : parsed.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
};

export default function AdminOrders() {
  const { cartCount } = useCart();
  const { token } = useAuth();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const getAuthToken = useCallback(
    () => token || localStorage.getItem("aureliaToken"),
    [token]
  );

  const authConfig = () => ({
    headers: {
      Authorization: `Bearer ${getAuthToken()}`
    }
  });

  // FETCH ALL ORDERS

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const authToken = getAuthToken();

      if (!authToken) {
        throw new Error("Please log in again.");
      }

      const response = await axios.get(
        `${API}/orders/admin`,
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
        err.message ||
        "Unable to load orders."
      );
    } finally {
      setLoading(false);
    }
  }, [getAuthToken]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // DASHBOARD STATISTICS

  const stats = useMemo(
    () => ({
      total: orders.length,

      revenue: orders
        .filter(
          (order) =>
            String(order.paymentStatus).toUpperCase() ===
            "PAID"
        )
        .reduce(
          (sum, order) =>
            sum + Number(order.totalAmount || 0),
          0
        ),

      pending: orders.filter((order) =>
        ["PENDING", "CONFIRMED", "SHIPPED"].includes(
          String(order.status).toUpperCase()
        )
      ).length,

      delivered: orders.filter(
        (order) =>
          String(order.status).toUpperCase() ===
          "DELIVERED"
      ).length
    }),
    [orders]
  );

  // SEARCH AND FILTER

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const status = String(
        order.status || ""
      ).toUpperCase();

      const matchesFilter =
        filter === "ALL" || filter === status;

      const text = [
        order.id,
        order.customerName,
        order.email,
        order.phone
      ]
        .join(" ")
        .toLowerCase();

      return (
        matchesFilter &&
        text.includes(search.trim().toLowerCase())
      );
    });
  }, [orders, search, filter]);

  // UPDATE ORDER STATUS

  const updateStatus = async (id, status) => {
    if (
      !window.confirm(
        `Change order #${id} to ${status}?`
      )
    ) {
      return;
    }

    setProcessingId(id);
    setError("");
    setSuccess("");

    try {
      await axios.put(
        `${API}/orders/admin/${id}/status`,
        { status },
        authConfig()
      );

      await fetchOrders();

      setSuccess(
        `Order #${id} updated to ${status}.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update order status."
      );
    } finally {
      setProcessingId(null);
    }
  };

  // RECORD COD PAYMENT

  const collectPayment = async (id) => {
    if (
      !window.confirm(
        `Confirm cash received for order #${id}?`
      )
    ) {
      return;
    }

    setProcessingId(id);
    setError("");
    setSuccess("");

    try {
      await axios.put(
        `${API}/orders/admin/${id}/collect-payment`,
        {},
        authConfig()
      );

      await fetchOrders();

      setSuccess(
        `COD payment recorded for order #${id}.`
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to record COD payment."
      );
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <>
      <Navbar cartCount={cartCount} />

      <main className="container aurelia-admin-page">

        {/* PAGE HEADER */}

        <div className="aurelia-admin-header">
          <div>
            <span className="aurelia-admin-kicker">
              AURELIA / ORDERS
            </span>

            <h1>Order Management</h1>

            <p>
              Manage customer orders, shipping,
              deliveries, tracking and COD payments.
            </p>
          </div>

          <button
            className="aurelia-admin-outline-btn"
            onClick={fetchOrders}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {/* ALERTS */}

        {error && (
          <div className="alert alert-danger">
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success">
            {success}
          </div>
        )}

        {/* STATISTICS */}

        <div className="aurelia-admin-stat-grid">
          {[
            {
              label: "Total Orders",
              value: stats.total,
              icon: ShoppingBag
            },
            {
              label: "Revenue Collected",
              value: money(stats.revenue),
              icon: Wallet
            },
            {
              label: "Pending Deliveries",
              value: stats.pending,
              icon: Truck
            },
            {
              label: "Delivered",
              value: stats.delivered,
              icon: PackageCheck
            }
          ].map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                className="aurelia-admin-stat-card"
                key={stat.label}
              >
                <div className="aurelia-admin-stat-icon">
                  <Icon size={23} />
                </div>

                <span>{stat.label}</span>
                <strong>{stat.value}</strong>
              </div>
            );
          })}
        </div>

        {/* ORDERS PANEL */}

        <div className="aurelia-admin-panel">

          {/* SEARCH AND FILTER */}

          <div className="aurelia-admin-toolbar">
            <div className="aurelia-admin-search">
              <Search size={18} />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search order, name or email..."
              />
            </div>

            <select
              value={filter}
              onChange={(event) =>
                setFilter(event.target.value)
              }
            >
              <option value="ALL">All Orders</option>
              <option value="PENDING">Pending</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="SHIPPED">Shipped</option>
              <option value="DELIVERED">Delivered</option>
              <option value="CANCELLED">Cancelled</option>
              <option value="PAYMENT_REVIEW">
                Payment Review
              </option>
            </select>
          </div>

          {/* ORDER LIST */}

          {loading ? (
            <div className="aurelia-admin-empty">
              Loading orders...
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="aurelia-admin-empty">
              No orders found.
            </div>
          ) : (
            <div className="aurelia-admin-order-list">

              {filteredOrders.map((order) => {
                const status = String(
                  order.status || ""
                ).toUpperCase();

                const paymentStatus = String(
                  order.paymentStatus || ""
                ).toUpperCase();

                const isCod =
                  String(
                    order.paymentMethod || ""
                  ).toUpperCase() === "COD";

                const isPaid = paymentStatus === "PAID";

                const canShip =
                  isCod && status === "CONFIRMED";

                const canCollect =
                  isCod &&
                  status === "SHIPPED" &&
                  !isPaid;

                const canDeliver =
                  isCod &&
                  status === "SHIPPED" &&
                  isPaid;

                const busy =
                  processingId === order.id;

                return (
                  <article
                    className="aurelia-admin-order-card"
                    key={order.id}
                  >

                    {/* ORDER TOP */}

                    <div className="aurelia-admin-order-top">
                      <div>
                        <h3>Order #{order.id}</h3>

                        <span>
                          <CalendarDays size={15} />
                          {formatDate(order.orderDate)}
                        </span>
                      </div>

                      <span
                        className={`aurelia-admin-order-status status-${status.toLowerCase()}`}
                      >
                        {status}
                      </span>
                    </div>

                    {/* ORDER BODY */}

                    <div className="aurelia-admin-order-body">

                      {/* CUSTOMER */}

                      <div>
                        <h4>Customer Details</h4>

                        <strong>
                          {order.customerName}
                        </strong>

                        <p>{order.email}</p>
                        <p>{order.phone}</p>

                        <p className="aurelia-admin-address">
                          <MapPin size={15} />
                          {order.address}, {order.city},{" "}
                          {order.state} - {order.pincode}
                        </p>
                      </div>

                      {/* PRODUCTS */}

                      <div>
                        <h4>Ordered Jewellery</h4>

                        {(order.items || []).map(
                          (item, index) => (
                            <div
                              className="aurelia-admin-order-item"
                              key={item.id ?? index}
                            >
                              <span>
                                {item.product?.name ||
                                  "Jewellery"}
                              </span>

                              <small>
                                Qty: {item.quantity}
                              </small>
                            </div>
                          )
                        )}
                      </div>

                      {/* PAYMENT */}

                      <div className="aurelia-admin-payment">
                        <span>Order Total</span>

                        <strong>
                          {money(order.totalAmount)}
                        </strong>

                        <p>
                          {isCod
                            ? "Cash on Delivery"
                            : order.paymentMethod ||
                              "Unknown"}
                        </p>

                        <p>
                          Payment:{" "}
                          <b
                            className={
                              isPaid
                                ? "aurelia-admin-paid"
                                : "aurelia-admin-pending"
                            }
                          >
                            {paymentStatus || "PENDING"}
                          </b>
                        </p>
                      </div>
                    </div>

                    {/* ORDER ACTIONS */}

                    <div className="aurelia-admin-order-actions">

                      {/* MARK SHIPPED */}

                      {canShip && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            updateStatus(
                              order.id,
                              "SHIPPED"
                            )
                          }
                        >
                          <Truck size={17} />
                          Mark Shipped
                        </button>
                      )}

                      {/* RECORD CASH */}

                      {canCollect && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            collectPayment(order.id)
                          }
                        >
                          <Banknote size={17} />
                          Record Cash Received
                        </button>
                      )}

                      {/* MARK DELIVERED */}

                      {canDeliver && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            updateStatus(
                              order.id,
                              "DELIVERED"
                            )
                          }
                        >
                          <PackageCheck size={17} />
                          Mark Delivered
                        </button>
                      )}

                      {/* NEW: UPDATE TRACKING */}

                      <Link
                        to={`/admin/orders/${order.id}/tracking`}
                        className="aurelia-admin-tracking-btn"
                        aria-label={`View or update tracking for order ${order.id}`}
                      >
                        <ClipboardList size={17} />
                        Update Tracking
                      </Link>

                      {/* COMPLETED */}

                      {status === "DELIVERED" && (
                        <span className="aurelia-admin-complete">
                          <CheckCircle2 size={18} />
                          Order Completed
                        </span>
                      )}

                      {/* CANCELLED */}

                      {status === "CANCELLED" && (
                        <span className="aurelia-admin-cancelled">
                          <XCircle size={18} />
                          Order Cancelled
                        </span>
                      )}

                      {/* NON-COD */}

                      {!isCod &&
                        status !== "CANCELLED" &&
                        status !== "DELIVERED" && (
                          <span className="aurelia-admin-legacy">
                            Non-COD order — review separately
                          </span>
                        )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
