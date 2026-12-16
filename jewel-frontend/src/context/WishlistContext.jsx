
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { useAuth } from "./AuthContext";

import {
  getWishlist,
  addWishlistItem,
  removeWishlistItem,
} from "../services/wishlistService";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user } = useAuth();

  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;

    const loadWishlist = async () => {
      setWishlist([]);

      if (!user || user.role !== "CUSTOMER") {
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const data = await getWishlist();

        if (active) {
          setWishlist(data);
        }
      } catch (error) {
        console.error("Wishlist loading failed:", error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadWishlist();

    return () => {
      active = false;
    };
  }, [user?.id, user?.email, user?.role]);

  const isWishlisted = (productId) => {
    return wishlist.some(
      (item) => Number(item.product?.id) === Number(productId)
    );
  };

  const toggleWishlist = async (product) => {
    if (!user || user.role !== "CUSTOMER") {
      throw new Error("Please login as a customer.");
    }

    if (isWishlisted(product.id)) {
      await removeWishlistItem(product.id);

      setWishlist((previous) =>
        previous.filter(
          (item) =>
            Number(item.product?.id) !== Number(product.id)
        )
      );
    } else {
      const savedItem = await addWishlistItem(product.id);

      setWishlist((previous) => {
        if (
          previous.some(
            (item) =>
              Number(item.product?.id) === Number(product.id)
          )
        ) {
          return previous;
        }

        return [...previous, savedItem];
      });
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        loading,
        wishlistCount: wishlist.length,
        isWishlisted,
        toggleWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error(
      "useWishlist must be used inside WishlistProvider"
    );
  }

  return context;
}
