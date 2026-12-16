
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import TrackOrder from "./pages/TrackOrder";
import AdminOrderTracking from "./pages/AdminOrderTracking";
import AdminProducts from "./pages/AdminProducts";
import AdminInventory from "./pages/AdminInventory";
import AdminCustomers from "./pages/AdminCustomers";
import ProtectedRoute from "./components/ProtectedRoute";
import Cart from "./pages/Cart";
import About from "./pages/About";
import Profile from "./pages/Profile";
import OrderDetails from "./pages/OrderDetails";
import AdminOrders from "./pages/AdminOrders";
import MyOrders from "./pages/MyOrders";
import Checkout from "./pages/Checkout";
import Wishlist from "./pages/Wishlist";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <Routes>
              <Route path="/" element={<Home />} />

              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={["ADMIN"]}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin/inventory"
                element={
                  <ProtectedRoute role="ADMIN">
                    <AdminInventory />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/orders/:orderId/tracking"
                element={
                  <ProtectedRoute role="CUSTOMER">
                    <TrackOrder />
                  </ProtectedRoute>
                }
              />


              <Route
                path="/admin/orders/:orderId/tracking"
                element={
                  <ProtectedRoute role="ADMIN">
                    <AdminOrderTracking />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin/customers"
                element={
                  <ProtectedRoute role="ADMIN">
                    <AdminCustomers />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin/products"
                element={
                  <ProtectedRoute allowedRoles={["ADMIN"]}>
                    <AdminProducts />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/admin/orders"
                element={
                  <ProtectedRoute allowedRoles={["ADMIN"]}>
                    <AdminOrders />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/my-orders"
                element={
                  <ProtectedRoute allowedRoles={["CUSTOMER"]}>
                    <MyOrders />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/order-details/:orderId"
                element={
                  <ProtectedRoute allowedRoles={["CUSTOMER"]}>
                    <OrderDetails />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/checkout"
                element={
                  <ProtectedRoute allowedRoles={["CUSTOMER"]}>
                    <Checkout />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/wishlist"
                element={
                  <ProtectedRoute allowedRoles={["CUSTOMER"]}>
                    <Wishlist />
                  </ProtectedRoute>
                }
              />

              <Route path="/cart" element={<Cart />} />
              
              <Route path="/about" element={<About />} />
              
              <Route
                path="/profile"
                element={
                  <ProtectedRoute role="CUSTOMER">
                    <Profile />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
