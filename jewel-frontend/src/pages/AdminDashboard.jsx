
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

import {
  Gem,
  ShoppingBag,
  Wallet,
  Package,
  ArrowUpRight,
  Truck,
  Users,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Tags,
  Boxes,
  UserRound,
  TrendingUp
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

import "../styles/Admin.css";

const API = (
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8080/api"
).replace(/\/+$/, "");

const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;

export default function AdminDashboard() {

  const { user, token } = useAuth();
  const { cartCount } = useCart();

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [customersError, setCustomersError] = useState("");

  // LOAD DASHBOARD DATA

  const loadDashboard = async () => {

    setLoading(true);
    setError("");
    setCustomersError("");

    const authToken =
      token || localStorage.getItem("aureliaToken");

    if (!authToken) {
      setError("Please log in again as an administrator.");
      setLoading(false);
      return;
    }

    const config = {
      headers: {
        Authorization: `Bearer ${authToken}`
      }
    };

    try {

      const [
        productsResponse,
        ordersResponse,
        categoriesResponse
      ] = await Promise.all([

        axios.get(`${API}/products`),

        axios.get(
          `${API}/orders/admin`,
          config
        ),

        axios.get(`${API}/categories`)

      ]);

      setProducts(
        Array.isArray(productsResponse.data)
          ? productsResponse.data
          : []
      );

      setOrders(
        Array.isArray(ordersResponse.data)
          ? ordersResponse.data
          : []
      );

      setCategories(
        Array.isArray(categoriesResponse.data)
          ? categoriesResponse.data
          : []
      );

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Unable to load dashboard statistics."
      );

    }

    // LOAD CUSTOMERS SEPARATELY
    // Dashboard remains available if customer API fails.

    try {

      const customersResponse = await axios.get(
        `${API}/admin/customers`,
        config
      );

      setCustomers(
        Array.isArray(customersResponse.data)
          ? customersResponse.data
          : []
      );

    } catch (err) {

      setCustomers([]);
      setCustomersError(
        "Customer statistics are unavailable. Check the admin customer API."
      );

    } finally {

      setLoading(false);

    }
  };

  useEffect(() => {
    loadDashboard();
  }, [token]);

  // CALCULATE DASHBOARD STATISTICS

  const stats = useMemo(() => {

    const revenue = orders

      .filter(
        (order) =>
          String(order.paymentStatus)
            .toUpperCase() === "PAID"
      )

      .reduce(
        (total, order) =>
          total + Number(order.totalAmount || 0),
        0
      );

    const lowStock = products.filter(
      (product) =>
        Number(product.stock) > 0 &&
        Number(product.stock) <= 5
    ).length;

    const outOfStock = products.filter(
      (product) =>
        Number(product.stock) === 0
    ).length;

    const pending = orders.filter(
      (order) =>
        [
          "PENDING",
          "CONFIRMED",
          "SHIPPED"
        ].includes(
          String(order.status).toUpperCase()
        )
    ).length;

    const delivered = orders.filter(
      (order) =>
        String(order.status).toUpperCase() ===
        "DELIVERED"
    ).length;

    const availableProducts = products.filter(
      (product) =>
        Number(product.stock) > 0
    ).length;

    const totalStock = products.reduce(
      (total, product) =>
        total + Number(product.stock || 0),
      0
    );

    return {

      products: products.length,

      categories: categories.length,

      orders: orders.length,

      customers: customers.length,

      revenue,

      lowStock,

      outOfStock,

      pending,

      delivered,

      availableProducts,

      totalStock

    };

  }, [products, orders, customers, categories]);

  // STATISTICS CARDS

  const statCards = [

    {
      title: "Total Products",
      value: stats.products,
      icon: Gem
    },

    {
      title: "Total Orders",
      value: stats.orders,
      icon: ShoppingBag
    },

    {
      title: "Revenue Collected",
      value: money(stats.revenue),
      icon: Wallet
    },

    {
      title: "Total Customers",
      value: customersError ? "—" : stats.customers,
      icon: Users
    },

    {
      title: "Categories",
      value: stats.categories,
      icon: Tags
    },

    {
      title: "Low Stock Products",
      value: stats.lowStock,
      icon: AlertTriangle
    },

    {
      title: "Out of Stock",
      value: stats.outOfStock,
      icon: Package
    },

    {
      title: "Total Stock Units",
      value: stats.totalStock,
      icon: Boxes
    }

  ];

  // MANAGEMENT NAVIGATION

  const managementCards = [

    {
      title: "Products & Categories",
      description:
        "Add jewellery products, edit details, manage categories and featured collections.",
      link: "/admin/products",
      button: "Manage Products",
      icon: Gem
    },

    {
      title: "Inventory Management",
      description:
        "Adjust stock quantities, monitor low stock and view stock adjustment history.",
      link: "/admin/inventory",
      button: "Manage Inventory",
      icon: Boxes
    },

    {
      title: "Customer Orders",
      description:
        "Manage customer orders, shipping, deliveries, order status and COD payments.",
      link: "/admin/orders",
      button: "Manage Orders",
      icon: Truck
    },

    {
      title: "Customer Management",
      description:
        "View registered customers, customer details, order history and spending.",
      link: "/admin/customers",
      button: "View Customers",
      icon: UserRound
    }

  ];

  return (
    <>

      <Navbar cartCount={cartCount} />

      <main className="container aurelia-admin-page">

        {/* HEADER */}

        <div className="aurelia-admin-header">

          <div>

            <span className="aurelia-admin-kicker">
              AURELIA / ADMINISTRATION
            </span>

            <h1>Store Overview</h1>

            <p>
              Welcome back, {user?.name || "Admin"}.
              Here's what's happening in your store.
            </p>

          </div>

          <button
            type="button"
            className="aurelia-admin-outline-btn"
            onClick={loadDashboard}
            disabled={loading}
          >

            <RefreshCw size={17} />

            {loading ? "Refreshing..." : "Refresh"}

          </button>

        </div>

        {/* ERROR MESSAGE */}

        {error && (

          <div className="alert alert-danger">
            {error}
          </div>

        )}

        {customersError && (

          <div className="alert alert-warning">
            {customersError}
          </div>

        )}

        {loading ? (

          <div className="aurelia-admin-empty">
            Loading dashboard...
          </div>

        ) : (

          <>

            {/* STATISTICS */}

            <div className="aurelia-admin-stat-grid">

              {statCards.map((stat) => {

                const Icon = stat.icon;

                return (

                  <div
                    className="aurelia-admin-stat-card"
                    key={stat.title}
                  >

                    <div className="aurelia-admin-stat-icon">
                      <Icon size={23} />
                    </div>

                    <span>{stat.title}</span>

                    <strong>{stat.value}</strong>

                  </div>

                );

              })}

            </div>

            {/* STORE MANAGEMENT */}

            <div className="aurelia-admin-section-heading">

              <div>

                <span className="aurelia-admin-kicker">
                  QUICK ACCESS
                </span>

                <h2>Store Management</h2>

              </div>

            </div>

            <div className="aurelia-admin-nav-grid">

              {managementCards.map((item) => {

                const Icon = item.icon;

                return (

                  <Link
                    key={item.title}
                    to={item.link}
                    className="aurelia-admin-nav-card"
                  >

                    <div className="aurelia-admin-nav-icon">
                      <Icon size={25} />
                    </div>

                    <h3>{item.title}</h3>

                    <p>{item.description}</p>

                    <span>

                      {item.button}

                      <ArrowUpRight size={17} />

                    </span>

                  </Link>

                );

              })}

            </div>

            {/* OVERVIEW SECTION */}

            <div className="aurelia-admin-overview-grid">

              {/* ORDER SUMMARY */}

              <div className="aurelia-admin-panel">

                <h3>Order Summary</h3>

                <div className="aurelia-admin-summary-row">

                  <span>
                    <Truck size={17} />
                    Pending Deliveries
                  </span>

                  <strong>{stats.pending}</strong>

                </div>

                <div className="aurelia-admin-summary-row">

                  <span>
                    <CheckCircle2 size={17} />
                    Delivered Orders
                  </span>

                  <strong>{stats.delivered}</strong>

                </div>

                <div className="aurelia-admin-summary-row">

                  <span>
                    <ShoppingBag size={17} />
                    Total Orders
                  </span>

                  <strong>{stats.orders}</strong>

                </div>

                <Link
                  to="/admin/orders"
                  className="aurelia-admin-text-link"
                >

                  View all orders

                  <ArrowUpRight size={16} />

                </Link>

              </div>

              {/* INVENTORY ALERTS */}

              <div className="aurelia-admin-panel">

                <h3>Inventory Alerts</h3>

                {stats.lowStock > 0 ||
                stats.outOfStock > 0 ? (

                  <p className="aurelia-admin-alert-text">

                    <AlertTriangle size={18} />

                    {stats.lowStock} low-stock and{" "}
                    {stats.outOfStock} out-of-stock
                    product(s).

                  </p>

                ) : (

                  <p className="aurelia-admin-success-text">

                    <CheckCircle2 size={18} />

                    All products have sufficient stock.

                  </p>

                )}

                <div className="aurelia-admin-summary-row">

                  <span>
                    <Package size={17} />
                    Available Products
                  </span>

                  <strong>
                    {stats.availableProducts}
                  </strong>

                </div>

                <div className="aurelia-admin-summary-row">

                  <span>
                    <Boxes size={17} />
                    Total Stock Units
                  </span>

                  <strong>
                    {stats.totalStock}
                  </strong>

                </div>

                <Link
                  to="/admin/inventory"
                  className="aurelia-admin-text-link"
                >

                  Manage inventory

                  <ArrowUpRight size={16} />

                </Link>

              </div>

              {/* CUSTOMER SUMMARY */}

              <div className="aurelia-admin-panel">

                <h3>Customer Summary</h3>

                <div className="aurelia-admin-summary-row">

                  <span>
                    <Users size={17} />
                    Registered Customers
                  </span>

                  <strong>
                    {customersError
                      ? "Unavailable"
                      : stats.customers}
                  </strong>

                </div>

                <div className="aurelia-admin-summary-row">

                  <span>
                    <TrendingUp size={17} />
                    Revenue Collected
                  </span>

                  <strong>
                    {money(stats.revenue)}
                  </strong>

                </div>

                <Link
                  to="/admin/customers"
                  className="aurelia-admin-text-link"
                >

                  View customers

                  <ArrowUpRight size={16} />

                </Link>

              </div>

              {/* CATEGORY SUMMARY */}

              <div className="aurelia-admin-panel">

                <h3>Category Summary</h3>

                <div className="aurelia-admin-summary-row">

                  <span>
                    <Tags size={17} />
                    Total Categories
                  </span>

                  <strong>
                    {stats.categories}
                  </strong>

                </div>

                <div className="mt-3 d-flex flex-wrap gap-2">

                  {categories.map((category) => (

                    <span
                      key={category.id}
                      className="aurelia-category-chip"
                    >

                      {category.name}

                    </span>

                  ))}

                </div>

                <Link
                  to="/admin/products"
                  className="aurelia-admin-text-link mt-3"
                >

                  Manage categories

                  <ArrowUpRight size={16} />

                </Link>

              </div>

            </div>

          </>

        )}

      </main>

      <Footer />

    </>
  );
}
