
import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8080/api";

function authHeaders() {
  const token = localStorage.getItem("aureliaToken");

  return {
    Authorization: `Bearer ${token}`,
  };
}

export const getWishlist = async () => {
  const response = await axios.get(
    `${API_BASE_URL}/wishlist`,
    { headers: authHeaders() }
  );

  return response.data;
};

export const addWishlistItem = async (productId) => {
  const response = await axios.post(
    `${API_BASE_URL}/wishlist/${productId}`,
    {},
    { headers: authHeaders() }
  );

  return response.data;
};

export const removeWishlistItem = async (productId) => {
  await axios.delete(
    `${API_BASE_URL}/wishlist/${productId}`,
    { headers: authHeaders() }
  );
};
