
import React from "react";
import ReactDOM from "react-dom/client";
import "./style.css";

function App() {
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
            <h1>WEAR YOUR<br /><span>CREATIVITY.</span></h1>
            <p>
              Create your own style. Discover unique designs
              and custom-made jerseys and T-shirts.
            </p>
            <a className="shop-button" href="#shop">EXPLORE COLLECTION</a>
          </div>
          <div className="hero-art">
            <div className="shirt-placeholder">ARTISTRY<br />CO.</div>
          </div>
        </section>

        <section className="shop-section" id="shop">
          <p className="eyebrow">OUR COLLECTION</p>
          <h2>Find Your Style.</h2>
          <p>Explore our custom sublimation apparel collection.</p>

          <div className="products">
            <div className="product-card">
              <div className="product-image">JERSEY</div>
              <h3>Custom Sublimation Jersey</h3>
              <p>Made for your team and your style.</p>
            </div>
            <div className="product-card">
              <div className="product-image red">T-SHIRT</div>
              <h3>Custom Sublimation T-Shirt</h3>
              <p>Make every design uniquely yours.</p>
            </div>
            <div className="product-card">
              <div className="product-image navy">YOUR DESIGN</div>
              <h3>Personalized Apparel</h3>
              <p>Bring your own artwork to life.</p>
            </div>
          </div>
        </section>

        <section className="custom-section" id="custom">
          <h2>Your Design. Your Identity.</h2>
          <p>Have your own artwork? Let us create apparel just for you.</p>
          <p className="coming">CUSTOM ORDERING COMING SOON</p>
        </section>
      </main>

      <footer>
        <div className="logo">ARTISTRY <span>CO.</span></div>
        <p>Designed to stand out.</p>
        <small>© {new Date().getFullYear()} ARTISTRY CO. All rights reserved.</small>
      </footer>
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode><App /></React.StrictMode>
);
