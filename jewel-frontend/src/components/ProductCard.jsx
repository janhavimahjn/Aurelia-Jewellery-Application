
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, ArrowRight } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../context/WishlistContext";

export default function ProductCard({
  product,
  onAddToCart,
}) {
  const navigate = useNavigate();

  const { user } = useAuth();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [saving, setSaving] = useState(false);

  const saved = isWishlisted(product.id);

  const handleWishlist = async () => {
    if (!user || user.role !== "CUSTOMER") {
      navigate("/login");
      return;
    }

    if (saving) return;

    try {
      setSaving(true);
      await toggleWishlist(product);
    } catch (error) {
      alert(
        error.response?.data?.message ||
        error.message ||
        "Unable to update wishlist."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <article className="product-card">
      <div className="product-image">
        <img
          src={product.imageUrl}
          alt={product.name}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src =
              "https://placehold.co/600x750/f6f1e9/8c7553?text=Jewellery";
          }}
        />

        {product.featured && (
          <span className="featured-label">
            BESTSELLER
          </span>
        )}

        <button
          type="button"
          className="wishlist-button"
          aria-label={
            saved
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          aria-pressed={saved}
          disabled={saving}
          onClick={handleWishlist}
          style={{
            color: saved ? "#b76e79" : undefined,
          }}
        >
          <Heart
            size={19}
            fill={saved ? "currentColor" : "none"}
          />
        </button>

        <button
          className="add-button"
          disabled={product.stock <= 0}
          onClick={() => onAddToCart(product)}
        >
          {product.stock > 0
            ? "Add to bag"
            : "Out of stock"}

          {product.stock > 0 && (
            <ArrowRight size={16} />
          )}
        </button>
      </div>

      <div className="product-info">
        <div>
          <h3>{product.name}</h3>

          <p>
            {product.category?.name || "Jewellery"}
          </p>

          {product.stock > 0 &&
            product.stock <= 5 && (
              <small className="stock-warning">
                Only {product.stock} left
              </small>
            )}
        </div>

        <strong>
          ₹{Number(product.price).toLocaleString("en-IN")}
        </strong>
      </div>
    </article>
  );
}
