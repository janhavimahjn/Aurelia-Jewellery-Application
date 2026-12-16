
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Image as ImageIcon,
  X,
  RefreshCw,
  Star,
  Tags,
  Package,
  AlertTriangle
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

const emptyProductForm = () => ({
  name: "",
  description: "",
  price: "",
  categoryId: "",
  imageUrl: "",
  stock: 0,
  featured: false
});

const emptyCategoryForm = () => ({
  name: "",
  description: ""
});

const formatPrice = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;

export default function AdminProducts() {
  const { token } = useAuth();
  const { cartCount } = useCart();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [savingProduct, setSavingProduct] = useState(false);
  const [savingCategory, setSavingCategory] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [deletingCategoryId, setDeletingCategoryId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editingCategoryId, setEditingCategoryId] = useState(null);

  const [productForm, setProductForm] = useState(emptyProductForm());
  const [categoryForm, setCategoryForm] = useState(emptyCategoryForm());

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [stockFilter, setStockFilter] = useState("ALL");

  const getAuthConfig = () => ({
    headers: {
      Authorization: `Bearer ${
        token || localStorage.getItem("aureliaToken")
      }`
    }
  });

  const getErrorMessage = (err, fallback) =>
    err.response?.data?.message ||
    err.response?.data?.detail ||
    fallback;

  // LOAD PRODUCTS AND CATEGORIES

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [productsResponse, categoriesResponse] =
        await Promise.all([
          axios.get(`${API}/products`),
          axios.get(`${API}/categories`)
        ]);

      setProducts(
        Array.isArray(productsResponse.data)
          ? productsResponse.data
          : []
      );

      setCategories(
        Array.isArray(categoriesResponse.data)
          ? categoriesResponse.data
          : []
      );
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to load products or categories."
        )
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // CATEGORY FORM

  const handleCategoryChange = (event) => {
    const { name, value } = event.target;

    setCategoryForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const resetCategoryForm = () => {
    setEditingCategoryId(null);
    setCategoryForm(emptyCategoryForm());
  };

  // ADD OR UPDATE CATEGORY

  const handleAddCategory = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const name = categoryForm.name.trim();
    const description = categoryForm.description.trim();

    if (!name) {
      setError("Category name is required.");
      return;
    }

    if (name.length > 60) {
      setError("Category name cannot exceed 60 characters.");
      return;
    }

    if (description.length > 300) {
      setError("Description cannot exceed 300 characters.");
      return;
    }

    setSavingCategory(true);

    try {
      const categoryData = { name, description };
      let savedCategory;

      if (editingCategoryId !== null) {
        const response = await axios.put(
          `${API}/categories/${editingCategoryId}`,
          categoryData,
          getAuthConfig()
        );

        savedCategory = response.data;
        setSuccess("Category updated successfully.");
      } else {
        const response = await axios.post(
          `${API}/categories`,
          categoryData,
          getAuthConfig()
        );

        savedCategory = response.data;
        setSuccess("Category added successfully.");
      }

      const response = await axios.get(`${API}/categories`);

      setCategories(
        Array.isArray(response.data) ? response.data : []
      );

      if (editingCategoryId === null && savedCategory?.id) {
        setProductForm((previous) => ({
          ...previous,
          categoryId: String(savedCategory.id)
        }));
      }

      resetCategoryForm();
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to save category.")
      );
    } finally {
      setSavingCategory(false);
    }
  };

  // EDIT CATEGORY

  const handleEditCategory = (category) => {
    setEditingCategoryId(category.id);

    setCategoryForm({
      name: category.name || "",
      description: category.description || ""
    });

    setError("");
    setSuccess("");

    document
      .getElementById("category-management")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
  };

  // DELETE CATEGORY

  const handleDeleteCategory = async (category) => {
    const productCount = products.filter(
      (product) =>
        Number(product.category?.id) === Number(category.id)
    ).length;

    if (productCount > 0) {
      setError(
        `Cannot delete "${category.name}". ` +
        `${productCount} product(s) belong to this category.`
      );
      setSuccess("");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete category "${category.name}"?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setDeletingCategoryId(category.id);

    try {
      await axios.delete(
        `${API}/categories/${category.id}`,
        getAuthConfig()
      );

      setCategories((previous) =>
        previous.filter((item) => item.id !== category.id)
      );

      if (editingCategoryId === category.id) {
        resetCategoryForm();
      }

      if (categoryFilter === String(category.id)) {
        setCategoryFilter("ALL");
      }

      if (productForm.categoryId === String(category.id)) {
        setProductForm((previous) => ({
          ...previous,
          categoryId: ""
        }));
      }

      setSuccess("Category deleted successfully.");
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Cannot delete this category. Remove its products first."
        )
      );
    } finally {
      setDeletingCategoryId(null);
    }
  };

  // PRODUCT FORM

  const handleProductChange = (event) => {
    const { name, value, type, checked } = event.target;

    setProductForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const resetProductForm = () => {
    setProductForm(emptyProductForm());
    setEditingId(null);
  };

  // ADD OR UPDATE PRODUCT

  const handleProductSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const price = Number(productForm.price);
    const stock = Number(productForm.stock);
    const categoryId = Number(productForm.categoryId);

    if (!productForm.name.trim()) {
      setError("Product name is required.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setError("Enter a valid product price.");
      return;
    }

    if (!Number.isSafeInteger(stock) || stock < 0) {
      setError("Enter a valid stock quantity.");
      return;
    }

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      setError("Please select a category.");
      return;
    }

    const productData = {
      name: productForm.name.trim(),
      description: productForm.description.trim(),
      price,
      category: {
        id: categoryId
      },
      imageUrl: productForm.imageUrl.trim(),
      stock,
      featured: Boolean(productForm.featured)
    };

    setSavingProduct(true);

    try {
      if (editingId !== null) {
        await axios.put(
          `${API}/products/${editingId}`,
          productData,
          getAuthConfig()
        );

        setSuccess("Product updated successfully.");
      } else {
        await axios.post(
          `${API}/products`,
          productData,
          getAuthConfig()
        );

        setSuccess("Product added successfully.");
      }

      resetProductForm();

      const response = await axios.get(`${API}/products`);

      setProducts(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to save product.")
      );
    } finally {
      setSavingProduct(false);
    }
  };

  // EDIT PRODUCT

  const handleEdit = (product) => {
    setEditingId(product.id);

    setProductForm({
      name: product.name || "",
      description: product.description || "",
      price: product.price ?? "",
      categoryId: String(product.category?.id || ""),
      imageUrl: product.imageUrl || "",
      stock: product.stock ?? 0,
      featured: Boolean(product.featured)
    });

    setError("");
    setSuccess("");

    document
      .getElementById("product-editor")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
  };

  // DELETE PRODUCT

  const handleDelete = async (id) => {
    if (!window.confirm(`Delete product #${id}?`)) {
      return;
    }

    setError("");
    setSuccess("");
    setDeletingId(id);

    try {
      await axios.delete(
        `${API}/products/${id}`,
        getAuthConfig()
      );

      setProducts((previous) =>
        previous.filter((product) => product.id !== id)
      );

      if (editingId === id) {
        resetProductForm();
      }

      setSuccess("Product deleted successfully.");
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to delete product. It may be referenced by an order."
        )
      );
    } finally {
      setDeletingId(null);
    }
  };

  // FILTER PRODUCTS

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const text = [
        product.name,
        product.description,
        product.category?.name
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = text.includes(
        search.trim().toLowerCase()
      );

      const matchesCategory =
        categoryFilter === "ALL" ||
        String(product.category?.id) === categoryFilter;

      const stock = Number(product.stock || 0);

      const matchesStock =
        stockFilter === "ALL" ||
        (stockFilter === "AVAILABLE" && stock > 0) ||
        (stockFilter === "LOW" && stock > 0 && stock <= 5) ||
        (stockFilter === "OUT" && stock === 0);

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStock
      );
    });
  }, [products, search, categoryFilter, stockFilter]);

  const lowStockCount = products.filter(
    (product) =>
      Number(product.stock) > 0 &&
      Number(product.stock) <= 5
  ).length;

  const outOfStockCount = products.filter(
    (product) => Number(product.stock) === 0
  ).length;

  // UI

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

            <h1>Products & Categories</h1>

            <p>
              Manage jewellery products, collections,
              categories and inventory.
            </p>
          </div>

          <button
            type="button"
            className="aurelia-admin-outline-btn"
            onClick={loadData}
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
              title: "Total Products",
              value: products.length,
              icon: Package
            },
            {
              title: "Categories",
              value: categories.length,
              icon: Tags
            },
            {
              title: "Low Stock",
              value: lowStockCount,
              icon: AlertTriangle
            },
            {
              title: "Out of Stock",
              value: outOfStockCount,
              icon: Package
            }
          ].map((stat) => {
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

        {/* CATEGORY MANAGEMENT */}

        <section
          id="category-management"
          className="aurelia-admin-panel mb-4"
        >
          <div className="aurelia-admin-section-heading">
            <div>
              <span className="aurelia-admin-kicker">
                CATEGORY MANAGEMENT
              </span>

              <h2>
                {editingCategoryId !== null
                  ? "Edit Category"
                  : "Add New Category"}
              </h2>
            </div>

            <Tags size={23} color="#8c7553" />
          </div>

          <form onSubmit={handleAddCategory}>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">
                  Category Name
                </label>

                <input
                  type="text"
                  className="form-control"
                  name="name"
                  value={categoryForm.name}
                  onChange={handleCategoryChange}
                  placeholder="e.g. Anklets"
                  maxLength={60}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  Category Description
                </label>

                <input
                  type="text"
                  className="form-control"
                  name="description"
                  value={categoryForm.description}
                  onChange={handleCategoryChange}
                  placeholder="e.g. Elegant everyday anklets"
                  maxLength={300}
                />
              </div>

              <div className="col-12 d-flex flex-wrap gap-2">
                <button
                  type="submit"
                  className="aurelia-admin-primary-btn"
                  disabled={savingCategory}
                >
                  {editingCategoryId === null ? (
                    <Plus size={17} />
                  ) : (
                    <Pencil size={17} />
                  )}

                  {savingCategory
                    ? "Saving..."
                    : editingCategoryId !== null
                    ? "Update Category"
                    : "Add Category"}
                </button>

                {editingCategoryId !== null && (
                  <button
                    type="button"
                    className="aurelia-admin-outline-btn"
                    onClick={resetCategoryForm}
                  >
                    <X size={16} />
                    Cancel Editing
                  </button>
                )}
              </div>
            </div>
          </form>

          {/* EXISTING CATEGORIES */}

          <div className="mt-4">
            <h6 className="fw-semibold mb-3">
              Existing Categories ({categories.length})
            </h6>

            {categories.length === 0 ? (
              <p className="text-muted small">
                No categories found.
              </p>
            ) : (
              <div className="aurelia-category-list">
                {categories.map((category) => {
                  const count = products.filter(
                    (product) =>
                      Number(product.category?.id) ===
                      Number(category.id)
                  ).length;

                  return (
                    <div
                      key={category.id}
                      className="aurelia-category-item"
                    >
                      <div>
                        <strong>{category.name}</strong>

                        {category.description && (
                          <small className="d-block">
                            {category.description}
                          </small>
                        )}

                        <small className="text-muted d-block mt-1">
                          {count} product(s)
                        </small>
                      </div>

                      <div className="d-flex gap-2 mt-2">
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() =>
                            handleEditCategory(category)
                          }
                        >
                          <Pencil size={14} className="me-1" />
                          Edit
                        </button>

                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() =>
                            handleDeleteCategory(category)
                          }
                          disabled={
                            deletingCategoryId === category.id ||
                            count > 0
                          }
                          title={
                            count > 0
                              ? "Remove or reassign products first"
                              : "Delete category"
                          }
                        >
                          <Trash2 size={14} className="me-1" />
                          {deletingCategoryId === category.id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* ADD / EDIT PRODUCT */}

        <section
          id="product-editor"
          className="aurelia-admin-panel aurelia-product-form-panel"
        >
          <div className="aurelia-admin-section-heading">
            <div>
              <span className="aurelia-admin-kicker">
                PRODUCT EDITOR
              </span>

              <h2>
                {editingId !== null
                  ? `Edit Product #${editingId}`
                  : "Add New Product"}
              </h2>
            </div>

            <Plus size={23} color="#8c7553" />
          </div>

          <form onSubmit={handleProductSubmit}>
            <div className="row g-3">

              <div className="col-md-6">
                <label className="form-label">
                  Product Name
                </label>

                <input
                  className="form-control"
                  name="name"
                  value={productForm.name}
                  onChange={handleProductChange}
                  maxLength={150}
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  Category
                </label>

                <select
                  className="form-select"
                  name="categoryId"
                  value={productForm.categoryId}
                  onChange={handleProductChange}
                  required
                >
                  <option value="">
                    Select Category
                  </option>

                  {categories.map((category) => (
                    <option
                      key={category.id}
                      value={category.id}
                    >
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  Price (₹)
                </label>

                <input
                  type="number"
                  className="form-control"
                  name="price"
                  value={productForm.price}
                  onChange={handleProductChange}
                  min="0.01"
                  step="0.01"
                  required
                />
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  Stock Quantity
                </label>

                <input
                  type="number"
                  className="form-control"
                  name="stock"
                  value={productForm.stock}
                  onChange={handleProductChange}
                  min="0"
                  step="1"
                  required
                />
              </div>

              <div className="col-12">
                <label className="form-label">
                  Product Image URL
                </label>

                <input
                  type="url"
                  className="form-control"
                  name="imageUrl"
                  value={productForm.imageUrl}
                  onChange={handleProductChange}
                  placeholder="https://example.com/jewellery.jpg"
                  maxLength={500}
                />
              </div>

              {productForm.imageUrl && (
                <div className="col-12">
                  <div className="aurelia-admin-image-preview">
                    <img
                      key={productForm.imageUrl}
                      src={productForm.imageUrl}
                      alt="Product preview"
                      onError={(event) => {
                        event.currentTarget.style.display =
                          "none";
                      }}
                    />
                  </div>
                </div>
              )}

              <div className="col-12">
                <label className="form-label">
                  Description
                </label>

                <textarea
                  className="form-control"
                  name="description"
                  rows={4}
                  value={productForm.description}
                  onChange={handleProductChange}
                />
              </div>

              <div className="col-12">
                <label className="d-flex align-items-center gap-2">
                  <input
                    type="checkbox"
                    name="featured"
                    checked={productForm.featured}
                    onChange={handleProductChange}
                  />

                  Featured Product
                </label>
              </div>

              <div className="col-12 d-flex flex-wrap gap-2 mt-4">
                <button
                  type="submit"
                  className="aurelia-admin-primary-btn"
                  disabled={savingProduct}
                >
                  {savingProduct
                    ? "Saving..."
                    : editingId !== null
                    ? "Update Product"
                    : "Add Product"}
                </button>

                {editingId !== null && (
                  <button
                    type="button"
                    className="aurelia-admin-outline-btn"
                    onClick={resetProductForm}
                  >
                    <X size={16} />
                    Cancel Editing
                  </button>
                )}
              </div>
            </div>
          </form>
        </section>

        {/* ALL PRODUCTS */}

        <section className="aurelia-admin-panel">
          <div className="aurelia-admin-section-heading">
            <div>
              <span className="aurelia-admin-kicker">
                PRODUCT CATALOG
              </span>

              <h2>
                All Products ({products.length})
              </h2>
            </div>
          </div>

          {/* SEARCH AND FILTERS */}

          <div className="aurelia-admin-toolbar">
            <div className="aurelia-admin-search">
              <Search size={18} />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search jewellery..."
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(event) =>
                setCategoryFilter(event.target.value)
              }
            >
              <option value="ALL">
                All Categories
              </option>

              {categories.map((category) => (
                <option
                  key={category.id}
                  value={String(category.id)}
                >
                  {category.name}
                </option>
              ))}
            </select>

            <select
              value={stockFilter}
              onChange={(event) =>
                setStockFilter(event.target.value)
              }
            >
              <option value="ALL">All Stock</option>
              <option value="AVAILABLE">In Stock</option>
              <option value="LOW">Low Stock</option>
              <option value="OUT">Out of Stock</option>
            </select>
          </div>

          {loading ? (
            <div className="aurelia-admin-empty">
              Loading products...
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="aurelia-admin-empty">
              No products found.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table aurelia-admin-table align-middle">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Featured</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProducts.map((product) => {
                    const stock = Number(product.stock || 0);

                    return (
                      <tr key={product.id}>
                        <td>
                          <div className="aurelia-admin-product-cell">
                            <div className="aurelia-admin-product-image">
                              {product.imageUrl ? (
                                <img
                                  src={product.imageUrl}
                                  alt={product.name}
                                />
                              ) : (
                                <ImageIcon size={23} />
                              )}
                            </div>

                            <div>
                              <strong>
                                {product.name}
                              </strong>

                              <small>
                                ID #{product.id}
                              </small>
                            </div>
                          </div>
                        </td>

                        <td>
                          {product.category?.name ||
                            "Uncategorized"}
                        </td>

                        <td>
                          {formatPrice(product.price)}
                        </td>

                        <td>
                          <span
                            className={`aurelia-admin-stock ${
                              stock === 0
                                ? "out"
                                : stock <= 5
                                ? "low"
                                : "available"
                            }`}
                          >
                            {stock === 0
                              ? "Out of Stock"
                              : stock <= 5
                              ? `Low: ${stock}`
                              : stock}
                          </span>
                        </td>

                        <td>
                          {product.featured ? (
                            <Star
                              size={18}
                              fill="#c4a574"
                              color="#c4a574"
                            />
                          ) : (
                            "-"
                          )}
                        </td>

                        <td>
                          <div className="aurelia-admin-action-group">
                            <button
                              type="button"
                              className="aurelia-admin-icon-btn"
                              onClick={() =>
                                handleEdit(product)
                              }
                              title="Edit Product"
                            >
                              <Pencil size={17} />
                            </button>

                            <button
                              type="button"
                              className="aurelia-admin-icon-btn danger"
                              onClick={() =>
                                handleDelete(product.id)
                              }
                              disabled={
                                deletingId === product.id
                              }
                              title="Delete Product"
                            >
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}
