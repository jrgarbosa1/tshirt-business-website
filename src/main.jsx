
import React, { useEffect, useMemo, useState } from "react";
import ReactDOM from "react-dom/client";
import { supabase } from "./supabase";
import "./style.css";

const ADULT_SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL"];
const KIDS_SIZES = ["2", "4", "6", "8", "10", "12", "14"];

function App() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [groups, setGroups] = useState({});
  const [quantities, setQuantities] = useState({});
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [chart, setChart] = useState(null);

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
          "Unable to load products."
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

  const getGroup = (product) => {
    return groups[product.id] || "Adult";
  };

  const getChart = (product, group) => {
    return group === "Kids"
      ? product.kids_size_chart
      : product.adult_size_chart;
  };

  const getSizes = (group) =>
    group === "Kids" ? KIDS_SIZES : ADULT_SIZES;

  const getQuantityKey = (product, group) =>
    `${product.id}-${group}`;

  const getQuantities = (product, group) =>
    quantities[getQuantityKey(product, group)] || {};

  const getTotalQuantity = (product, group) =>
    Object.values(getQuantities(product, group)).reduce(
      (total, quantity) => total + (Number(quantity) || 0),
      0
    );

  const updateQuantity = (product, group, size, value) => {
    const key = getQuantityKey(product, group);
    const safeValue = Math.max(0, Math.floor(Number(value) || 0));

    setQuantities((previous) => ({
      ...previous,
      [key]: {
        ...(previous[key] || {}),
        [size]: safeValue,
      },
    }));
  };

  const addToCart = (product) => {
    const group = getGroup(product);
    const selectedQuantities = getQuantities(product, group);

    const selectedSizes = getSizes(group)
      .map((size) => ({
        size,
        quantity: Number(selectedQuantities[size]) || 0,
      }))
      .filter((item) => item.quantity > 0);

    const total = selectedSizes.reduce(
      (sum, item) => sum + item.quantity,
      0
    );

    if (total === 0) {
      alert("Please enter at least one size quantity.");
      return;
    }

    setCart((previous) => [
      ...previous,
      {
        productId: product.id,
        name: product.name,
        group,
        price: Number(product.price),
        sizes: selectedSizes,
        quantity: total,
      },
    ]);

    setQuantities((previous) => ({
      ...previous,
      [getQuantityKey(product, group)]: {},
    }));

    setShowCart(true);
  };

  const removeCartItem = (index) => {
    setCart((previous) =>
      previous.filter((_, itemIndex) => itemIndex !== index)
    );
  };

  const cartQuantity = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = useMemo(
    () =>
      cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0
      ),
    [cart]
  );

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

        <button
          className="cart"
          onClick={() => setShowCart(!showCart)}
        >
          Cart ({cartQuantity})
        </button>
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
          <p>Choose your apparel, sizes, and quantities.</p>

          {loading && <p>Loading products...</p>}
          {error && <p>{error}</p>}

          {!loading && !error && (
            <div className="products">
              {products.map((product) => {
                const category = categories.find(
                  (item) => item.id === product.category_id
                );

                const hasKids = Boolean(product.kids_size_chart);
                const group = getGroup(product);
                const sizes = getSizes(group);
                const total = getTotalQuantity(product, group);
                const chartUrl = getChart(product, group);

                return (
                  <div className="product-card" key={product.id}>
                    <div className="product-image">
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

                    <h3>{formatPrice(product.price)} / piece</h3>

                    <div className="product-order">
                      <label>Size category</label>

                      {hasKids ? (
                        <select
                          value={group}
                          onChange={(event) =>
                            setGroups((previous) => ({
                              ...previous,
                              [product.id]: event.target.value,
                            }))
                          }
                        >
                          <option value="Adult">Adult</option>
                          <option value="Kids">Kids</option>
                        </select>
                      ) : (
                        <p>Adult Sizes</p>
                      )}

                      <button
                        type="button"
                        className="size-chart-button"
                        onClick={() =>
                          chartUrl
                            ? setChart({
                                name: product.name,
                                group,
                                url: chartUrl,
                              })
                            : alert("Size chart is not available.")
                        }
                      >
                        View {group} Size Chart
                      </button>

                      <h4>Select quantities per size</h4>

                      <div className="size-grid">
                        {sizes.map((size) => (
                          <label key={size} className="size-option">
                            <span>{size}</span>
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={
                                getQuantities(product, group)[size] ?? 0
                              }
                              onChange={(event) =>
                                updateQuantity(
                                  product,
                                  group,
                                  size,
                                  event.target.value
                                )
                              }
                            />
                          </label>
                        ))}
                      </div>

                      <p className="size-total">
                        Total pieces: <strong>{total}</strong>
                      </p>

                      <p className="size-total">
                        Subtotal:{" "}
                        <strong>
                          {formatPrice(total * Number(product.price))}
                        </strong>
                      </p>

                      <button
                        type="button"
                        className="shop-button add-cart-button"
                        onClick={() => addToCart(product)}
                      >
                        ADD TO CART
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="custom-section" id="custom">
          <h2>Your Design. Your Identity.</h2>
          <p>
            Have your own artwork? Let us create apparel just for you.
          </p>
          <p className="coming">CUSTOM ORDERING COMING SOON</p>
        </section>

        {showCart && (
          <section className="cart-section" id="shopping-cart">
            <div className="cart-heading">
              <h2>Your Shopping Cart</h2>
              <button onClick={() => setShowCart(false)}>
                Close
              </button>
            </div>

            {cart.length === 0 ? (
              <p>Your cart is empty.</p>
            ) : (
              <>
                {cart.map((item, index) => (
                  <div className="cart-item" key={`${item.productId}-${index}`}>
                    <h3>{item.name}</h3>
                    <p>{item.group} sizes</p>

                    {item.sizes.map((size) => (
                      <p key={size.size}>
                        {size.size}: {size.quantity} pcs
                      </p>
                    ))}

                    <p>
                      {item.quantity} pcs × {formatPrice(item.price)}
                    </p>

                    <strong>
                      {formatPrice(item.quantity * item.price)}
                    </strong>

                    <button
                      onClick={() => removeCartItem(index)}
                    >
                      Remove
                    </button>
                  </div>
                ))}

                <div className="cart-total">
                  <h3>Total Pieces: {cartQuantity}</h3>
                  <h2>Subtotal: {formatPrice(subtotal)}</h2>
                  <p>Delivery fee, if applicable, is not included.</p>
                </div>

                <button
                  className="shop-button"
                  onClick={() =>
                    alert("Checkout will be added in a later step.")
                  }
                >
                  PROCEED TO CHECKOUT
                </button>
              </>
            )}
          </section>
        )}
      </main>

      {chart && (
        <div
          className="chart-overlay"
          onClick={() => setChart(null)}
        >
          <div
            className="chart-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="chart-close"
              onClick={() => setChart(null)}
            >
              ✕ Close
            </button>

            <h2>{chart.name}</h2>
            <p>{chart.group} Size Chart</p>

            <img
              src={chart.url}
              alt={`${chart.name} ${chart.group} size chart`}
            />
          </div>
        </div>
      )}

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
