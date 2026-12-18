import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { useSite } from './context/SiteContext';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import MyOrders from './pages/MyOrders';
import OrderDetails from './pages/OrderDetails';
import Wishlist from './pages/Wishlist';
import Profile from './pages/Profile';
import Notifications from './pages/Notifications';
import Login from './pages/Login';
import Register from './pages/Register';
import SellerDashboard from './pages/sellerDashboard';
import SellerOrders from './pages/SellerOrders';
import SellerInventory from './pages/Sellerinventory';
import SellerProducts from './pages/SellerProducts';
import SellerReports from './pages/SellerReports';
import SellerEarnings from './pages/SellerEarnings';
import StockLogs from './pages/StockLogs';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import AdminOrders from './pages/AdminOrders';
import AdminCategories from './pages/AdminCategories';
import AdminPayouts from './pages/AdminPayout';
import AdminSettings from './pages/AdminSettings';
import DeliveryDashboard from './pages/DeliveryDashboard';

const guard = (roles, el) => <ProtectedRoute roles={roles}>{el}</ProtectedRoute>;

export default function App() {
  const { settings } = useSite();

  return (
    <>
      {settings.announcement && (
        <div className="bg-warning text-dark text-center small py-1 px-2">
          {settings.announcement}
        </div>
      )}
      <Navbar />
      <Routes>
        <Route path="/" element={<Shop />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/profile" element={guard(undefined, <Profile />)} />
        <Route path="/notifications" element={guard(undefined, <Notifications />)} />
        <Route path="/checkout" element={guard(['customer'], <Checkout />)} />
        <Route path="/orders" element={guard(['customer'], <MyOrders />)} />
        <Route path="/orders/:id" element={guard(['customer'], <OrderDetails />)} />
        <Route path="/wishlist" element={guard(['customer'], <Wishlist />)} />
        <Route path="/seller" element={guard(['seller'], <SellerDashboard />)} />
        <Route path="/seller/orders" element={guard(['seller'], <SellerOrders />)} />
        <Route path="/seller/inventory" element={guard(['seller'], <SellerInventory />)} />
        <Route path="/seller/products" element={guard(['seller'], <SellerProducts />)} />
        <Route path="/seller/reports" element={guard(['seller'], <SellerReports />)} />
        <Route path="/seller/earnings" element={guard(['seller'], <SellerEarnings />)} />
        <Route path="/stock-logs" element={guard(['seller', 'admin'], <StockLogs />)} />
        <Route path="/admin" element={guard(['admin'], <AdminDashboard />)} />
        <Route path="/admin/users" element={guard(['admin'], <AdminUsers />)} />
        <Route path="/admin/orders" element={guard(['admin'], <AdminOrders />)} />
        <Route path="/admin/categories" element={guard(['admin'], <AdminCategories />)} />
        <Route path="/admin/payouts" element={guard(['admin'], <AdminPayouts />)} />
        <Route path="/admin/settings" element={guard(['admin'], <AdminSettings />)} />
        <Route path="/delivery" element={guard(['delivery'], <DeliveryDashboard />)} />
      </Routes>
    </>
  );
}