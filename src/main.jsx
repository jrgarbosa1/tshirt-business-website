
import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import { supabase } from "./supabase";
import "./style.css";

function App() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadStore() {
      const [productsResult, categoriesResult] = await Promise.all([
        supabase
          .from("products")
          .select("*")
          .eq("is_active", true)
          .order("created_at", { ascending: true }),

        supabase
          .from("categories")
          .select("*")
          .eq("is_active", true)
          .order("name", { ascending: true }),
      ]);

      if (productsResult.error || categoriesResult.error) {
        setError(
  productsResult.error?.message ||
  categoriesResult.error?.message ||
  "Unknown error"
);
      } else {
        setProducts(productsResult.data || []);
        setCategories(categoriesResult.data || []);
      }

      setLoading(false);
    }

    loadStore();
  }, []);

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
      maximumFractionDigits: 2,
    }).format(price);

  return (
    <>
      <header className="navbar">
        <div className="logo">
          ARTISTRY <span>CO.</span>
        </div>

        <nav>
          <a href="#home">Home</a>
          <a href="#shop">Shop</a>
          <a href="#custom">Custom Design</a>
        </nav>

        <button className="cart">Cart (0)</button>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <p className="eyebrow">CUSTOM SUBLIMATION APPAREL</p>
            <h1>
              WEAR YOUR
              <br />
              <span>CREATIVITY.</span>
            </h1>
            <p>
              Create your own style. Discover unique designs
              and custom-made jerseys and T-shirts.
            </p>
            <a className="shop-button" href="#shop">
              EXPLORE COLLECTION
            </a>
          </div>

          <div className="hero-art">
            <div className="shirt-placeholder">
              ARTISTRY
              <br />
              CO.
            </div>
          </div>
        </section>

        <section className="shop-section" id="shop">
          <p className="eyebrow">OUR COLLECTION</p>
          <h2>Find Your Style.</h2>
          <p>Explore our custom sublimation apparel collection.</p>

          <div className="products">
            {loading && <p>Loading products...</p>}

            {error && <p>{error}</p>}

            {!loading && !error && products.length === 0 && (
              <p>No products available yet.</p>
            )}

            {!loading &&
              !error &&
              products.map((product, index) => {
                const category = categories.find(
                  (item) => item.id === product.category_id
                );

                return (
                  <div className="product-card" key={product.id}>
                    <div
                      className={`product-image ${
                        index % 2 === 1 ? "red" : "navy"
                      }`}
                    >
                      {product.main_image ? (
                        <img
                          src={product.main_image}
                          alt={product.name}
                        />
                      ) : (
                        product.name
                      )}
                    </div>

                    <h3>{product.name}</h3>
                    <p>{category?.name || "Custom Apparel"}</p>
                    <h3>{formatPrice(product.price)}</h3>
                  </div>
                );
              })}
          </div>
        </section>

        <section className="custom-section" id="custom">
          <h2>Your Design. Your Identity.</h2>
          <p>
            Have your own artwork? Let us create apparel just for you.
          </p>
          <p className="coming">CUSTOM ORDERING COMING SOON</p>
        </section>
      </main>

      <footer>
        <div className="logo">
          ARTISTRY <span>CO.</span>
        </div>
        <p>Designed to stand out.</p>
        <small>
          © {new Date().getFullYear()} ARTISTRY CO. All rights reserved.
        </small>
      </footer>
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
