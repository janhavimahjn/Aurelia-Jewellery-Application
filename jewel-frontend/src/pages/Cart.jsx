
import { Link, useNavigate } from "react-router-dom";
import { Plus, Minus, Trash2 } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useCart } from "../context/CartContext";

export default function Cart() {
  const {
    cart,
    cartCount,
    cartTotal,
    updateQuantity,
    removeFromCart,
  } = useCart();

  const navigate = useNavigate();

  return (
    <>
      <Navbar cartCount={cartCount} />

      <main className="container py-5">
        <h2 className="mb-4">Your Shopping Bag</h2>

        {cart.length === 0 ? (
          <div className="text-center py-5">
            <h4>Your bag is empty</h4>
            <p>Discover something beautiful for yourself.</p>
            <Link to="/" className="btn btn-dark">
              Continue Shopping
            </Link>
          </div>
        ) : (
          <>
            {cart.map((item) => (
              <div
                key={item.id}
                className="d-flex align-items-center gap-3 border-bottom py-3"
              >
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  style={{
                    width: "100px",
                    height: "110px",
                    objectFit: "cover",
                  }}
                />

                <div className="flex-grow-1">
                  <h5>{item.name}</h5>
                  <p>₹{Number(item.price).toLocaleString("en-IN")}</p>

                  <div className="d-flex align-items-center gap-3">
                    <button
                      className="btn btn-outline-dark btn-sm"
                      disabled={item.quantity <= 1}
                      onClick={() =>
                        updateQuantity(item.id, item.quantity - 1)
                      }
                    >
                      <Minus size={14} />
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      className="btn btn-outline-dark btn-sm"
                      disabled={item.quantity >= item.stock}
                      onClick={() =>
                        updateQuantity(item.id, item.quantity + 1)
                      }
                    >
                      <Plus size={14} />
                    </button>

                    <button
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => removeFromCart(item.id)}
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                </div>

                <strong>
                  ₹{(Number(item.price) * item.quantity).toLocaleString("en-IN")}
                </strong>
              </div>
            ))}

            <div className="text-end mt-4">
              <h4>
                Total: ₹{cartTotal.toLocaleString("en-IN")}
              </h4>
              <button
                className="btn btn-dark mt-3"
                onClick={() => navigate("/checkout")}
              >
                Proceed to Checkout
              </button>
            </div>
          </>
        )}
      </main>

      <Footer />
    </>
  );
}
