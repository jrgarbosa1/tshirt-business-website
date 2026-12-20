
import React, { useEffect, useMemo, useState } from "react";
import ReactDOM from "react-dom/client";
import { supabase } from "./supabase";
import "./style.css";

const ADULT_SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL"];
const KIDS_SIZES = ["2", "4", "6", "8", "10", "12", "14"];

function App() {

  const submitOrder = async (event) => {
    event.preventDefault();

    if (cart.length === 0) {
      alert("Your cart is empty.");
      return;
    }

    setSubmitting(true);

    try {
      const items = cart.map((item) => ({
  product_id: item.productId,
  size_group: item.group,
  design_name: item.design || "",
  garments: item.shirts.map((shirt) => ({
    size: shirt.size,
    name: shirt.name,
    number: shirt.number,
    name_placement: shirt.namePlacement,
    number_placement: shirt.numberPlacement,
    logo_placement: shirt.logoPlacement || "none",
    logo_notes: shirt.logoNotes || "",
  })),
}));

      const { data, error } = await supabase.rpc(
        "create_artistry_order",
        {
          p_customer_name: checkoutForm.name,
          p_customer_phone: checkoutForm.phone,
          p_customer_email: checkoutForm.email || null,
          p_delivery_address: checkoutForm.address,
          p_delivery_notes: checkoutForm.deliveryNotes,
          p_customer_notes: checkoutForm.customerNotes,
          p_items: items,
        }
      );

      if (error) throw error;
      if (!data?.success) throw new Error("Order could not be created.");

      alert(
        `Order successfully placed!\n\nOrder Number: ${data.order_number}\nTotal: ${formatPrice(data.total)}\n50% Downpayment: ${formatPrice(data.downpayment_amount)}`
      );

      
const orderMessage = `
ARTISTRY CO. - NEW ORDER

Order Number: ${data.order_number}

Customer: ${checkoutForm.name}
Phone: ${checkoutForm.phone}
Address: ${checkoutForm.address}

ORDER DETAILS:

${cart.map((item) => `
${item.name} (${item.group})
Design: ${item.design || "Not selected"}

${item.shirts.map((shirt, i) =>
  `${i + 1}. ${shirt.name || "No name"} - ${shirt.size} - ${shirt.number || "No number"}`
).join("\n")}

Quantity: ${item.quantity}
`).join("\n")}

NOTE: ${checkoutForm.customerNotes || "None"}

Total: ${formatPrice(data.total)}
Downpayment (50%): ${formatPrice(data.downpayment_amount)}
Balance: ${formatPrice(data.balance_due)}
`;

window.location.href =
  "https://m.me/ArtistryCoAds?text=" +
  encodeURIComponent(orderMessage);

      
    } catch (error) {
      console.error("Checkout error:", error);
      alert(error.message || "Unable to place order.");
    } finally {
      setSubmitting(false);
    }
  };

  
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [currentPage, setCurrentPage] = useState("home");
  const [selectedDesign, setSelectedDesign] = useState(null);
  const [showDesignDetails, setShowDesignDetails] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(0);
const [showLargePreview, setShowLargePreview] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [chart, setChart] = useState(null);

  const [group, setGroup] = useState("Adult");
  const [quantities, setQuantities] = useState({});
  const [shirtDetails, setShirtDetails] = useState([]);
  const [cart, setCart] = useState([]);

  const [showCheckout, setShowCheckout] = useState(false);
const [submitting, setSubmitting] = useState(false);

const [checkoutForm, setCheckoutForm] = useState({
  name: "",
  phone: "",
  email: "",
  address: "",
  deliveryNotes: "",
  customerNotes: "",
});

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

  const getSizes = (selectedGroup) =>
    selectedGroup === "Kids" ? KIDS_SIZES : ADULT_SIZES;

  const getChart = (product, selectedGroup) =>
    selectedGroup === "Kids"
      ? product.kids_size_chart
      : product.adult_size_chart;

  const openOrder = (product) => {
  setSelectedProduct(product);
  setCurrentPage("designs");
  setSelectedDesign(null);
  setGroup("Adult");
  setQuantities({});
  setShirtDetails([]);
  setChart(null);
  setShowCart(false);
};


const closeOrder = () => {
  setSelectedProduct(null);
  setCurrentPage("home");
  setQuantities({});
  setShirtDetails([]);
  setSelectedDesign(null);
};


  const updateQuantity = (size, value) => {
    const safeValue = Math.max(0, Math.floor(Number(value) || 0));

    setQuantities((previous) => ({
      ...previous,
      [size]: safeValue,
    }));
  };

  const totalQuantity = Object.values(quantities).reduce(
    (sum, value) => sum + (Number(value) || 0),
    0
  );

  const createShirtDetails = () => {
    if (totalQuantity === 0) {
      alert("Please enter at least one size quantity.");
      return;
    }

    const entries = [];

    getSizes(group).forEach((size) => {
      const quantity = Number(quantities[size]) || 0;

      for (let i = 0; i < quantity; i++) {
        entries.push({
  size,
  name: "",
  number: "",
  namePlacement: "none",
  numberPlacement: "none",
  logoPlacement: "none",
  logoNotes: "",
});
      }
    });

    setShirtDetails(entries);
  };

  const updateShirtDetail = (index, field, value) => {
    setShirtDetails((previous) =>
      previous.map((shirt, i) =>
        i === index ? { ...shirt, [field]: value } : shirt
      )
    );
  };

  const addToCart = () => {
    if (!selectedProduct || shirtDetails.length === 0) {
      alert("Please create your individual shirt details first.");
      return;
    }

    const invalidDetails = shirtDetails.some((shirt) => {
      if (shirt.namePlacement !== "none" && !shirt.name.trim()) return true;
      if (shirt.numberPlacement !== "none" && !shirt.number.trim()) return true;
      return false;
    });

    if (invalidDetails) {
      alert("Please complete the name or number for your selected personalization.");
      return;
    }

    const item = {
      productId: selectedProduct.id,
      name: selectedProduct.name,
      group,
      design: selectedDesign,
      price: Number(selectedProduct.price),
      shirts: shirtDetails.map((shirt) => ({ ...shirt })),
      quantity: shirtDetails.length,
    };

    setCart((previous) => [...previous, item]);
    closeOrder();
    setShowCart(true);
  };

  const removeCartItem = (index) => {
    setCart((previous) =>
      previous.filter((_, i) => i !== index)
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
  <img
    src="/artistry-logo.webp"
    alt="ARTISTRY CO."
    className="logo-image"
  />
</div>

        <nav>
          <a href="#home">Home</a>
          <a href="#shop">Shop</a>
          <a href="#custom">Custom Design</a>
        </nav>

        <button
          className="cart"
          onClick={() => {
            setShowCart(true);
            setSelectedProduct(null);
          }}
        >
          Cart ({cartQuantity})
        </button>
      </header>

  <main>
  {currentPage === "home" && (
    <>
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
          <p>Choose your favorite apparel and customize your order.</p>
          
<div className="category-icons">
  {[
    { name: "T-Shirt", image: "/a TSHIRT.webp" },
    { name: "Polo Shirt", image: "/a POLO TSHIRT.webp" },
    { name: "Jersey", image: "/A JERSEY.webp" },
    { name: "Long Sleeve", image: "/a LONG SLEEVE.webp" },
  ].map((item) => (
    <button
      key={item.name}
      className="category-icon"
      onClick={() => {
        const product = products.find((p) =>
          p.name.toLowerCase().includes(item.name.toLowerCase())
        );
        if (product) openOrder(product);
      }}
    >
      <div>
        <img src={item.image} alt={item.name} />
      </div>
      <span>{item.name}</span>
    </button>
  ))}

  <a className="category-icon" href="#custom">
    <div>＋</div>
    <span>Customized</span>
  </a>
</div>


          {loading && <p>Loading products...</p>}
          {error && <p>{error}</p>}

          {!loading && !error && (
            <div className="products">
              {products.map((product) => {
                const category = categories.find(
                  (item) => item.id === product.category_id
                );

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

                    <button
                      className="shop-button add-cart-button"
                      onClick={() => openOrder(product)}
                    >
                      ORDER NOW
                    </button>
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
      </>
      )}
      </main>

      {selectedProduct && (
  <section className="design-page">
            <button className="chart-close" onClick={closeOrder}>
              ✕ Close
            </button>

            <h2>{selectedProduct.name}</h2>
            <h3>{formatPrice(selectedProduct.price)} / piece</h3>

            <h3>Choose Your Design</h3>

<div className="design-grid">
  {[1, 2, 3, 4, 5, 6].map((design) => (
    <button
      type="button"
      key={design}
      className={`design-card ${
        selectedDesign === `Design ${design}` ? "selected" : ""
      }`}
      onClick={() => {
  setSelectedDesign(`Design ${design}`);
  setShowDesignDetails(true);
}}
    >
      <div className="design-placeholder">
        DESIGN {design}
      </div>
      <span>Design {design}</span>
    </button>
  ))}
</div>

{showDesignDetails && selectedDesign && (
  <div className="design-details-overlay">
    <div className="design-details-modal">
      <button
  className="chart-close"
  onClick={() => setShowDesignDetails(false)}
>
  ✕ Close
</button>
      <div className="design-preview">
  <button
    onClick={() =>
      setPreviewIndex((previewIndex + 2) % 3)
    }
  >
    ❮
  </button>

  <div
    className="design-preview-image"
    onClick={() => setShowLargePreview(true)}
  >
    {["FRONT VIEW", "BACK VIEW", "DETAIL VIEW"][previewIndex]}
    <p>Click to enlarge</p>
  </div>

  <button
    onClick={() =>
      setPreviewIndex((previewIndex + 1) % 3)
    }
  >
    ❯
  </button>
</div>
     {showLargePreview && (
  <div
    className="large-preview-overlay"
    onClick={() => setShowLargePreview(false)}
  >
    <div className="large-preview-modal">
      <button
        className="chart-close"
        onClick={() => setShowLargePreview(false)}
      >
        ✕ Close
      </button>
      <h3>{["FRONT VIEW", "BACK VIEW", "DETAIL VIEW"][previewIndex]}</h3>
      <p>Design preview will appear here.</p>
    </div>
  </div>
)}
      <p>Selected: <strong>{selectedDesign}</strong></p>

      <label>Size category</label>

            {selectedProduct.kids_size_chart ? (
              <select
                value={group}
                onChange={(event) => {
                  setGroup(event.target.value);
                  setQuantities({});
                  setShirtDetails([]);
                }}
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
              onClick={() => {
                const url = getChart(selectedProduct, group);
                if (url) {
                  setChart({
                    name: selectedProduct.name,
                    group,
                    url,
                  });
                } else {
                  alert("Size chart is not available.");
                }
              }}
            >
              VIEW {group.toUpperCase()} SIZE CHART
            </button>

            <h3>Select quantities per size</h3>

            <div className="size-grid">
              {getSizes(group).map((size) => (
                <label className="size-option" key={size}>
                  <span>{size}</span>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={quantities[size] ?? 0}
                    onChange={(event) =>
                      updateQuantity(size, event.target.value)
                    }
                  />
                </label>
              ))}
            </div>

            <p className="size-total">
              Total pieces: <strong>{totalQuantity}</strong>
            </p>

            <p className="size-total">
              Subtotal:{" "}
              <strong>
                {formatPrice(totalQuantity * Number(selectedProduct.price))}
              </strong>
            </p>

            <button
              className="shop-button add-cart-button"
              onClick={createShirtDetails}
            >
              CONTINUE TO SHIRT DETAILS
            </button>

            {shirtDetails.length > 0 && (
              <div className="shirt-details-section">
                <h3>Individual Shirt Details</h3>
                <p>
                  Personalization is optional. Leave it blank for plain shirts.
                </p>

                {shirtDetails.map((shirt, index) => (
                  <div className="shirt-detail-card" key={index}>
                    <h4>Shirt #{index + 1}</h4>

                    <label>Size</label>
                    <select
                      value={shirt.size}
                      onChange={(event) =>
                        updateShirtDetail(index, "size", event.target.value)
                      }
                    >
                      {getSizes(group).map((size) => (
                        <option key={size} value={size}>{size}</option>
                      ))}
                    </select>

                    <label>Name (optional)</label>
                    <input
                      type="text"
                      placeholder="Enter name"
                      value={shirt.name}
                      onChange={(event) =>
                        updateShirtDetail(index, "name", event.target.value)
                      }
                    />

                    <label>Name placement</label>
                    <select
                      value={shirt.namePlacement}
                      onChange={(event) =>
                        updateShirtDetail(index, "namePlacement", event.target.value)
                      }
                    >
                      <option value="none">No name</option>
                      <option value="front">Front</option>
                      <option value="back">Back</option>
                      <option value="both">Both front and back</option>
                    </select>

                    <label>Number (optional)</label>
                    <input
                      type="text"
                      placeholder="Enter number"
                      value={shirt.number}
                      onChange={(event) =>
                        updateShirtDetail(index, "number", event.target.value)
                      }
                    />

                    <label>Number placement</label>
                    <select
                      value={shirt.numberPlacement}
                      onChange={(event) =>
                        updateShirtDetail(index, "numberPlacement", event.target.value)
                      }
                    >
                      <option value="none">No number</option>
                      <option value="front">Front</option>
                      <option value="back">Back</option>
                      <option value="both">Both front and back</option>
                    </select>
                    <label>Logo placement</label>
<select
  value={shirt.logoPlacement}
  onChange={(event) =>
    updateShirtDetail(index, "logoPlacement", event.target.value)
  }
>
  <option value="none">No logo</option>
  <option value="front">Front</option>
  <option value="back">Back</option>
  <option value="both">Both front and back</option>
</select>

<label>Logo notes (optional)</label>
<input
  type="text"
  placeholder="e.g. Left chest, 3 inches"
  value={shirt.logoNotes}
  onChange={(event) =>
    updateShirtDetail(index, "logoNotes", event.target.value)
  }
/>
                  </div>
                ))}

                <button
                  className="shop-button add-cart-button"
                  onClick={addToCart}
                >
                  ADD TO CART
                </button>
                            </div>
            )}
          </div>
        </div>
      </section>
    )}

      {showCart && (
        <div
          className="chart-overlay"
          onClick={() => setShowCart(false)}
        >
          <div
            className="chart-modal cart-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="chart-close"
              onClick={() => setShowCart(false)}
            >
              ✕ Close
            </button>

            <h2>Your Shopping Cart</h2>

            {cart.length === 0 ? (
              <p>Your cart is empty.</p>
            ) : (
              <>
                {cart.map((item, index) => (
                  <div className="cart-item" key={`${item.productId}-${index}`}>
                    <h3>{item.name}</h3>
                    <p>{item.group} sizes</p>

                    <p>
  <strong>Selected Design:</strong> {item.design || "Not selected"}
</p>

                    {item.shirts.map((shirt, shirtIndex) => (
                      <div className="shirt-cart-detail" key={shirtIndex}>
                        <strong>Shirt #{shirtIndex + 1}</strong>
                        <p>Size: {shirt.size}</p>
                        <p>Name: {shirt.name || "None"}</p>
                        <p>Name placement: {shirt.namePlacement}</p>
                        <p>Number: {shirt.number || "None"}</p>
                        <p>Number placement: {shirt.numberPlacement}</p>
                        <p>Logo placement: {shirt.logoPlacement || "none"}</p>
                         <p>Logo notes: {shirt.logoNotes || "None"}</p>
                      </div>
                    ))}

                    <p>{item.quantity} pcs × {formatPrice(item.price)}</p>
                    <strong>
                      {formatPrice(item.quantity * item.price)}
                    </strong>

                    <button onClick={() => removeCartItem(index)}>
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
             onClick={() => setShowCheckout(true)}
                >
                  PROCEED TO CHECKOUT
                </button>
              </>
            )}
          </div>
        </div>
      )}

      
      
{showCheckout && (
  <div
    className="chart-overlay"
    onClick={() => setShowCheckout(false)}
  >
    <div
      className="chart-modal cart-modal"
      onClick={(event) => event.stopPropagation()}
    >
      <button
        className="chart-close"
        onClick={() => setShowCheckout(false)}
      >
        ✕ Close
      </button>

      <h2>ARTISTRY CO. Checkout</h2>

       <form onSubmit={submitOrder}>
        <label>Full Name *</label>
        <input
          required
          value={checkoutForm.name}
          onChange={(event) =>
            setCheckoutForm({
              ...checkoutForm,
              name: event.target.value,
            })
          }
        />

        <label>Phone Number *</label>
        <input
          required
          value={checkoutForm.phone}
          onChange={(event) =>
            setCheckoutForm({
              ...checkoutForm,
              phone: event.target.value,
            })
          }
        />

        <label>Email (Optional)</label>
        <input
          type="email"
          value={checkoutForm.email}
          onChange={(event) =>
            setCheckoutForm({
              ...checkoutForm,
              email: event.target.value,
            })
          }
        />

        <label>Complete Delivery Address *</label>
        <textarea
          required
          value={checkoutForm.address}
          onChange={(event) =>
            setCheckoutForm({
              ...checkoutForm,
              address: event.target.value,
            })
          }
        />

        <label>Delivery Notes (Optional)</label>
        <textarea
          value={checkoutForm.deliveryNotes}
          onChange={(event) =>
            setCheckoutForm({
              ...checkoutForm,
              deliveryNotes: event.target.value,
            })
          }
        />

        <label>Additional Order Notes (Optional)</label>
        <textarea
          value={checkoutForm.customerNotes}
          onChange={(event) =>
            setCheckoutForm({
              ...checkoutForm,
              customerNotes: event.target.value,
            })
          }
        />

        <div className="cart-total">
          <h3>Order Summary</h3>
          <p>Total Pieces: {cartQuantity}</p>
          <h3>Subtotal: {formatPrice(subtotal)}</h3>
          <p>Delivery Fee: To be negotiated through Messenger</p>
          <h3>50% Downpayment: {formatPrice(subtotal * 0.5)}</h3>
          <p>Remaining Balance: {formatPrice(subtotal * 0.5)}</p>
        </div>

<button className="shop-button" type="submit" disabled={submitting}>
  {submitting ? "PLACING ORDER..." : "PLACE ORDER"}
</button>
      </form>
    </div>
  </div>
)}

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
