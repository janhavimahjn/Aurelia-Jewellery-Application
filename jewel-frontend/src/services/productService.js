import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8080/api";

const productAPI = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Get all products
export const getAllProducts = async () => {
  const response = await productAPI.get("/products");
  return response.data;
};

// Get product by ID
export const getProductById = async (id) => {
  const response = await productAPI.get(`/products/${id}`);
  return response.data;
};

// Get products by category
export const getProductsByCategory = async (category) => {
  const response = await productAPI.get("/products", {
    params: { category },
  });

  return response.data;
};

// Search products
export const searchProducts = async (search) => {
  const response = await productAPI.get("/products", {
    params: { search },
  });

  return response.data;
};

// Get featured products
export const getFeaturedProducts = async () => {
  const response = await productAPI.get("/products", {
    params: { featured: true },
  });

  return response.data;
};

// Check backend connection
export const checkBackend = async () => {
  const response = await productAPI.get("/health");
  return response.data;
};

export default productAPI;