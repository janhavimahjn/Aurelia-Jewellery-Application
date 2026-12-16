
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Search,
  ShoppingBag,
  Heart,
  Menu,
  X,
  User,
  UserRound,
  LogOut,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

export default function Navbar({
  search = "",
  setSearch = () => {},
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();

  const navigate = useNavigate();

  const openWishlist = () => {
    if (!user || user.role !== "CUSTOMER") {
      navigate("/login");
      return;
    }

    navigate("/wishlist");
  };

  return (
    <>
      <div className="announcement">
        ✨ Thoughtfully designed jewellery, made for every day ✨
      </div>

      <header className="navbar">
        <button
          className="icon-button mobile-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <Link to="/" className="brand">
          aurelia<span>.</span>
        </Link>

        <nav
          className={`nav-links ${
            menuOpen ? "show-menu" : ""
          }`}
        >
          <Link to="/" onClick={() => setMenuOpen(false)}>
            Home
          </Link>

          <Link
            to="/#collections"
            onClick={() => setMenuOpen(false)}
          >
            Collections
          </Link>

          <Link
            to="/#products"
            onClick={() => setMenuOpen(false)}
          >
            Shop All
          </Link>

          <Link
            to="/about"
            onClick={() => setMenuOpen(false)}
          >
            Our Story
          </Link>
        </nav>

        <div className="nav-actions">
          <label className="search-box">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search jewellery"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search jewellery"
            />
          </label>

          <button
            className="icon-button"
            aria-label="Wishlist"
            onClick={openWishlist}
            style={{ position: "relative" }}
          >
            <Heart />

            {wishlistCount > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: "-5px",
                  right: "-7px",
                  background: "#8c7553",
                  color: "white",
                  borderRadius: "50%",
                  fontSize: "10px",
                  minWidth: "17px",
                  height: "17px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {wishlistCount}
              </span>
            )}
          </button>

          <Link
            to="/cart"
            className="icon-button cart-button"
            aria-label="Shopping bag"
          >
            <ShoppingBag />
            <span>{cartCount}</span>
          </Link>

          {user ? (
            <div className="nav-account">

              {user.role === "CUSTOMER" && (
                <>
                  <Link
                    to="/my-orders"
                    className="nav-auth-link"
                  >
                    My Orders
                  </Link>

                  <Link
                    to="/profile"
                    className="nav-auth-link nav-profile-link"
                  >
                    <UserRound size={16} strokeWidth={1.8} />
                    <span>My Profile</span>
                  </Link>
                </>
              )}

              <span className="nav-user">
                <User size={16} strokeWidth={1.8} />
                <span>{user.name}</span>
              </span>

              <button
                className="nav-auth-button"
                onClick={logout}
              >
                <LogOut size={16} strokeWidth={1.8} />
                <span>Logout</span>
              </button>

            </div>
          ) : (
            <div className="nav-account">
              <Link
                to="/login"
                className="nav-auth-link"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="nav-register-link"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </header>
    </>
  );
}
