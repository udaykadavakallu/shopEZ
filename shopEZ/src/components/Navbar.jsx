import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import NotificationBell from "./NotificationBell";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Safely get role (in case user is stored with uppercase or missing)
  const role = user?.role?.toLowerCase();

  const handleLogout = () => {
    if (logout) logout();
    localStorage.clear();
    sessionStorage.clear();
    setMenuOpen(false);
    navigate("/login", { replace: true });
  };

  return (
    <>
      <header className="site-header">
        <div className="header-left">
          <Link to="/" className="brand-logo">ShopEZ</Link>
          <Link to="/">Shop</Link>
          <button
            type="button"
            className="hamburger-btn"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
          >
            &#9776;
          </button>
        </div>

        <div className="header-right">
          {/* Cart Custom Emoji */}
          <Link to="/checkout" className="cart-link" title="Cart">
            🛒
          </Link>

          {/* Notification Bell Component */}
          <NotificationBell />

          {/* Profile Name */}
          <span>{user?.name || user?.username || "Uday Kadavakallu"}</span>

          {/* Logout */}
          <button className="logout-btn" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="drawer-overlay" onClick={() => setMenuOpen(false)}></div>
      )}

      <aside className={`sidebar-drawer ${menuOpen ? "open" : ""}`}>
        <div className="drawer-top">
          <h3>Menu</h3>
          <button className="close-btn" onClick={() => setMenuOpen(false)}>
            &times;
          </button>
        </div>

        <nav className="drawer-links">
          {/* SHOW ADMIN LINKS ONLY FOR ADMIN */}
          {role === "admin" && (
            <>
              <Link to="/admin" onClick={() => setMenuOpen(false)}>Dashboard</Link>
              <Link to="/admin/users" onClick={() => setMenuOpen(false)}>Users</Link>
              <Link to="/admin/orders" onClick={() => setMenuOpen(false)}>Admin Orders</Link>
              <Link to="/admin/categories" onClick={() => setMenuOpen(false)}>Categories</Link>
              <Link to="/admin/payouts" onClick={() => setMenuOpen(false)}>Payouts</Link>
              <Link to="/admin/settings" onClick={() => setMenuOpen(false)}>Settings</Link>
            </>
          )}

          {/* SHOW SELLER LINKS ONLY FOR SELLER */}
          {role === "seller" && (
            <>
              <Link to="/seller" onClick={() => setMenuOpen(false)}>Dashboard</Link>
              <Link to="/seller/orders" onClick={() => setMenuOpen(false)}>Orders</Link>
              <Link to="/seller/inventory" onClick={() => setMenuOpen(false)}>Inventory</Link>
              <Link to="/seller/products" onClick={() => setMenuOpen(false)}>My products</Link>
              <Link to="/seller/reports" onClick={() => setMenuOpen(false)}>Reports</Link>
              <Link to="/seller/earnings" onClick={() => setMenuOpen(false)}>Earnings</Link>
              <Link to="/stock-logs" onClick={() => setMenuOpen(false)}>Stock log</Link>
            </>
          )}

          {/* SHOW CUSTOMER LINKS IF CUSTOMER */}
          {role === "customer" && (
            <>
              <Link to="/orders" onClick={() => setMenuOpen(false)}>My Orders</Link>
              <Link to="/wishlist" onClick={() => setMenuOpen(false)}>Wishlist</Link>
              <Link to="/checkout" onClick={() => setMenuOpen(false)}>Cart / Checkout</Link>
            </>
          )}
        </nav>
      </aside>
    </>
  );
}