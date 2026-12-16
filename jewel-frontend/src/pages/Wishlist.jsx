
import { Link, useNavigate } from "react-router-dom";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";

export default function Wishlist() {
  const navigate = useNavigate();

  const { wishlist, loading, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleRemove = async (product) => {
    try {
      await toggleWishlist(product);
    } catch (error) {
      alert("Unable to remove product from wishlist.");
    }
  };

  const handleAddToCart = (product) => {
    if (product.stock <= 0) return;

    addToCart(product);
    navigate("/cart");
  };

  return (
    <>
      <Navbar />

      <main className="container py-5">
        <div className="text-center mb-5">
          <Heart
            size={32}
            color="#8c7553"
            className="mb-3"
          />

          <h2
            style={{
              fontFamily: "'Playfair Display', serif",
            }}
          >
            My Wishlist
          </h2>

          <p className="text-muted">
            A collection of jewellery you love.
          </p>
        </div>

        {loading ? (
          <div className="text-center py-5">
            Loading your wishlist...
          </div>
        ) : wishlist.length === 0 ? (
          <div className="text-center py-5">
            <Heart
              size={50}
              color="#b5a18b"
              className="mb-3"
            />

            <h4>Your wishlist is empty</h4>

            <p className="text-muted">
              Save your favourite jewellery by clicking
              the heart icon.
            </p>

            <Link to="/" className="btn btn-dark mt-3">
              Explore Jewellery
            </Link>
          </div>
        ) : (
          <div className="row g-4">
            {wishlist.map((item) => {
              const product = item.product;

              if (!product) return null;

              return (
                <div
                  className="col-12 col-sm-6 col-lg-3"
                  key={item.id}
                >
                  <div className="card h-100 border-0 shadow-sm">
                    <img
                      src={
                        product.imageUrl ||
                        "https://placehold.co/600x750/f6f1e9/8c7553?text=Jewellery"
                      }
                      alt={product.name}
                      style={{
                        width: "100%",
                        height: "270px",
                        objectFit: "cover",
                      }}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src =
                          "https://placehold.co/600x750/f6f1e9/8c7553?text=Jewellery";
                      }}
                    />

                    <div className="card-body d-flex flex-column">
                      <h5>{product.name}</h5>

                      <p className="text-muted small">
                        {product.category?.name || "Jewellery"}
                      </p>

                      <h5 className="mb-3">
                        ₹{Number(product.price).toLocaleString("en-IN")}
                      </h5>

                      <div className="mt-auto d-grid gap-2">
                        <button
                          className="btn btn-dark"
                          disabled={product.stock <= 0}
                          onClick={() =>
                            handleAddToCart(product)
                          }
                        >
                          <ShoppingBag
                            size={16}
                            className="me-2"
                          />

                          {product.stock > 0
                            ? "Add to Bag"
                            : "Out of Stock"}
                        </button>

                        <button
                          className="btn btn-outline-danger"
                          onClick={() =>
                            handleRemove(product)
                          }
                        >
                          <Trash2
                            size={16}
                            className="me-2"
                          />
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
