
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import {
  ArrowRight,
  Search,
  PackageOpen,
  RefreshCw,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import ProductCard from "../components/ProductCard";
import Footer from "../components/Footer";

import { useCart } from "../context/CartContext";

import {
  getAllProducts,
  checkBackend,
} from "../services/productService";

/* ==========================================
   JEWELLERY COLLECTIONS
========================================== */

const collections = [
  {
    name: "Rings",
    category: "Rings",
  },
  {
    name: "Necklaces",
    category: "Necklaces",
  },
  {
    name: "Earrings",
    category: "Earrings",
  },
  {
    name: "Bracelets",
    category: "Bracelets",
  },
  {
    name: "Anklets",
    category: "Anklets",
  },
];

export default function Home() {
  const [products, setProducts] = useState([]);

  const { cartCount, addToCart } = useCart();

  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [apiStatus, setApiStatus] =
    useState("Connecting...");

  const location = useLocation();

  /* ==========================================
     FETCH PRODUCTS
  ========================================== */

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllProducts();

      setProducts(Array.isArray(data) ? data : []);

      setApiStatus("UP");
    } catch (err) {
      console.error("Product API error:", err);

      setError(
        "Unable to load products. Please check your backend connection."
      );

      setApiStatus("Offline");
    } finally {
      setLoading(false);
    }
  };

  /* ==========================================
     CHECK BACKEND CONNECTION
  ========================================== */

  const checkConnection = async () => {
    try {
      await checkBackend();

      setApiStatus("UP");
    } catch (err) {
      console.error(
        "Backend connection failed:",
        err
      );

      setApiStatus("Offline");
    }
  };

  /* ==========================================
     INITIAL PAGE LOAD
  ========================================== */

  useEffect(() => {
    loadProducts();
    checkConnection();
  }, []);

  /* ==========================================
     SCROLL FROM OTHER PAGES

     Supports:
     /#collections
     /#products
     /#story
  ========================================== */

  useEffect(() => {
    if (location.hash) {
      const sectionId =
        location.hash.substring(1);

      const timer = setTimeout(() => {
        document
          .getElementById(sectionId)
          ?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
      }, 150);

      return () => clearTimeout(timer);
    }

    window.scrollTo({
      top: 0,
      behavior: "auto",
    });
  }, [location.pathname, location.hash]);

  /* ==========================================
     SELECT COLLECTION
  ========================================== */

  const selectCollection = (
    selectedCategory
  ) => {
    setCategory(selectedCategory);
    setSearch("");

    document
      .getElementById("products")
      ?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
  };

  /* ==========================================
     SEARCH AND FILTER PRODUCTS
  ========================================== */

  const filteredProducts = useMemo(() => {
    const searchText =
      search.trim().toLowerCase();

    return products.filter((product) => {
      const productCategory =
        typeof product.category === "string"
          ? product.category
          : product.category?.name ||
            product.categoryName ||
            "";

      const productName =
        (product.name || "").toLowerCase();

      const productDescription =
        (product.description || "")
          .toLowerCase();

      const matchesCategory =
        category === "All" ||
        productCategory.toLowerCase() ===
          category.toLowerCase();

      const matchesSearch =
        productName.includes(searchText) ||
        productDescription.includes(searchText) ||
        productCategory
          .toLowerCase()
          .includes(searchText);

      return matchesCategory && matchesSearch;
    });
  }, [products, category, search]);

  /* ==========================================
     PRODUCT COUNT BY CATEGORY
  ========================================== */

  const categoryCounts = useMemo(() => {
    const counts = {};

    products.forEach((product) => {
      const categoryName =
        typeof product.category === "string"
          ? product.category
          : product.category?.name ||
            product.categoryName ||
            "";

      const key =
        categoryName.trim().toLowerCase();

      counts[key] = (counts[key] || 0) + 1;
    });

    return counts;
  }, [products]);

  /* ==========================================
     CLEAR FILTERS
  ========================================== */

  const clearFilters = () => {
    setCategory("All");
    setSearch("");
  };

  return (
    <div className="store">

      {/* NAVBAR */}

      <Navbar
        cartCount={cartCount}
        search={search}
        setSearch={setSearch}
      />

      <main>

        {/* HERO SECTION */}

        <Hero />

        {/* =================================
            COLLECTIONS SECTION
        ================================= */}

        <section
          id="collections"
          className="collections section"
        >

          <div className="section-heading">

            <div>
              <p className="eyebrow">
                FIND YOUR FAVOURITE
              </p>

              <h2>Made to be worn.</h2>
            </div>

            <button
              type="button"
              className="text-link home-view-all"
              onClick={() =>
                selectCollection("All")
              }
            >
              View all
              <ArrowRight size={16} />
            </button>

          </div>

          <div className="collection-grid">

            {collections.map((item) => (
              <button
                type="button"
                key={item.category}
                className={
                  category === item.category
                    ? "collection-chip active"
                    : "collection-chip"
                }
                onClick={() =>
                  selectCollection(item.category)
                }
                aria-pressed={
                  category === item.category
                }
              >

                <div className="home-collection-info">

                  <span className="home-collection-name">
                    {item.name}
                  </span>

                  {!loading && !error && (
                    <small className="home-collection-count">
                      {categoryCounts[
                        item.category.toLowerCase()
                      ] || 0}{" "}
                      pieces
                    </small>
                  )}

                </div>

                <ArrowRight size={16} />

              </button>
            ))}

          </div>

        </section>

        {/* =================================
            PRODUCTS SECTION
        ================================= */}

        <section
          id="products"
          className="products section"
        >

          <div className="section-heading">

            <div>

              <p className="eyebrow">
                THE PIECES YOU'LL KEEP
              </p>

              <h2>
                {category === "All"
                  ? "Our favourites"
                  : `Explore ${category}`}
              </h2>

            </div>

            {!loading && !error && (
              <span className="product-count">
                {filteredProducts.length}{" "}
                {filteredProducts.length === 1
                  ? "piece"
                  : "pieces"}
              </span>
            )}

          </div>

          {/* CATEGORY FILTERS */}

          <div className="filters">

            {[
              "All",
              ...collections.map(
                (item) => item.category
              ),
            ].map((item) => (
              <button
                type="button"
                key={item}
                className={
                  category === item
                    ? "filter active"
                    : "filter"
                }
                onClick={() =>
                  setCategory(item)
                }
                aria-pressed={
                  category === item
                }
              >
                {item}
              </button>
            ))}

          </div>

          {/* ACTIVE SEARCH INFORMATION */}

          {search.trim() && (
            <div className="home-search-result">

              <div className="home-search-text">

                <Search size={17} />

                <span>
                  Search results for{" "}
                  <strong>
                    "{search.trim()}"
                  </strong>
                </span>

              </div>

              <button
                type="button"
                onClick={() => setSearch("")}
                className="home-clear-filter"
              >
                Clear search
              </button>

            </div>
          )}

          {/* LOADING STATE */}

          {loading && (
            <div
              className="empty-state"
              role="status"
            >

              <div className="loader"></div>

              <p>
                Loading beautiful jewellery
                pieces...
              </p>

            </div>
          )}

          {/* ERROR STATE */}

          {!loading && error && (
            <div
              className="empty-state"
              role="alert"
            >

              <PackageOpen
                size={45}
                strokeWidth={1.3}
                className="home-empty-icon"
              />

              <p>{error}</p>

              <button
                type="button"
                className="primary-button"
                onClick={loadProducts}
              >
                <RefreshCw size={16} />
                Try Again
              </button>

            </div>
          )}

          {/* PRODUCT GRID */}

          {!loading && !error && (
            <>

              {filteredProducts.length > 0 && (
                <div className="product-grid">

                  {filteredProducts.map(
                    (product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onAddToCart={addToCart}
                      />
                    )
                  )}

                </div>
              )}

              {/* NO PRODUCTS FOUND */}

              {filteredProducts.length === 0 && (
                <div className="empty-state">

                  <PackageOpen
                    size={50}
                    strokeWidth={1.3}
                    className="home-empty-icon"
                  />

                  <h4>
                    No jewellery products found
                  </h4>

                  <p>
                    Try another category or
                    search for a different
                    jewellery piece.
                  </p>

                  <button
                    type="button"
                    className="primary-button"
                    onClick={clearFilters}
                  >
                    Explore All Products
                    <ArrowRight size={16} />
                  </button>

                </div>
              )}

            </>
          )}

        </section>

        {/* =================================
            BRAND STORY SECTION
        ================================= */}

        <section
          id="story"
          className="story"
        >

          <p className="eyebrow">
            THE AURELIA PHILOSOPHY
          </p>

          <h2>
            Keep the pieces.
            <br />
            Forget the occasion.
          </h2>

          <p>
            Jewellery should be part of your
            everyday story, not just your
            special days.
          </p>

          <div className="home-story-actions">

            <Link
              to="/about"
              className="primary-button"
            >
              Discover Our Story
              <ArrowRight size={16} />
            </Link>

            <button
              type="button"
              className="text-link home-view-all"
              onClick={() =>
                selectCollection("All")
              }
            >
              Find your piece
              <ArrowRight size={16} />
            </button>

          </div>

        </section>

      </main>

      {/* FOOTER */}

      <Footer />

      {/* BACKEND CONNECTION STATUS */}

      <div
        className={`connection-status ${
          apiStatus === "UP"
            ? "online"
            : "offline"
        }`}
      >
        API: {apiStatus}
      </div>

    </div>
  );
}
