
import React from "react";
import ReactDOM from "react-dom/client";
import "./style.css";
function App() {
  return (
    <div style={{ fontFamily: "Arial, sans-serif", padding: "40px", textAlign: "center" }}>
      <h1>Welcome to Our T-Shirt Store</h1>
      <p>Custom Sublimation T-Shirts & Jerseys</p>
      <p>Our online store is coming soon!</p>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
