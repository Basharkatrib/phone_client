import { Route, Routes, Navigate } from "react-router-dom"
import BtmHeader from "./components/header/BtmHeader"
import TopHeader from "./components/header/TopHeader"
import Home from "./page/home/Home"
import ProductDetails from "./page/productDetails/ProductDetails"
import Cart from "./page/home/cart/Cart"
import MyOrders from "./page/home/orders/MyOrders"
import { Toaster } from "react-hot-toast"
import ScrollToTop from "./components/ScrollToTop"
import { AnimatePresence } from "framer-motion"
import CategoryPage from "./page/home/CategoryPage/CategoryPage"
import SearchResults from "./page/SearchResults"
import Login from "./page/auth/Login"
import Register from "./page/auth/Register"
import AdminProducts from "./page/admin/AdminProducts"
import MyProducts from "./page/admin/MyProducts"
import AdminDashboard from "./page/admin/AdminDashboard"
import Orders from "./page/admin/Orders"
import Categories from "./page/admin/Categories"
import Users from "./page/admin/Users"
import Deposits from "./page/admin/Deposits"
import WalletPage from "./page/wallet/WalletPage"
import PartnerVendors from "./page/home/PartnerVendors/PartnerVendors"
import VendorDashboard from "./page/vendor/VendorDashboard"
import VendorCategories from "./page/vendor/VendorCategories"
import VendorOrders from "./page/vendor/VendorOrders"
import { FavoritesProvider } from "./components/context/FavoritesContext"
import Prefared from "./page/Prefared"

function App() {
  return (
    <FavoritesProvider>
      <Toaster position="bottom-right" toastOptions={{
        style: {
          background: '#e9e9e9',
          borderRadius: '5px',
          padding: '14px'
        }
      }} />

      <ScrollToTop />

      {/* الهيدر يظهر دائماً وفي كل الصفحات بشكل طبيعي */}
      <header>
        <TopHeader />
        <BtmHeader />
      </header>

      <AnimatePresence mode="wait">
        <Routes>
          {/* مسارات المتجر الأساسية مفتوحة وعامة بالكامل */}
          <Route path="/" element={<Home />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/orders" element={<MyOrders />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/wallet" element={<WalletPage />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/category/:category" element={<CategoryPage />} />
          <Route path="/partner-vendors" element={<PartnerVendors />} />

          {/* مسارات المصادقة */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* مسارات الأدمن */}
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route path="/my-products" element={<MyProducts />} />
          <Route path="/admin/orders" element={<Orders />} />
          <Route path="/admin/categories" element={<Categories />} />
          <Route path="/admin/users" element={<Users />} />
          <Route path="/admin/deposits" element={<Deposits />} />

          {/* مسارات المزودين الفرعيين VIP */}
          <Route path="/vendor/dashboard" element={<VendorDashboard />} />
          <Route path="/vendor/categories" element={<VendorCategories />} />
          <Route path="/vendor/products" element={<MyProducts />} />
          <Route path="/vendor/orders" element={<VendorOrders />} />

          {/* مسارات المستخدم */}
          <Route path="/favorites" element={<Prefared />} />

          {/* أي مسار عشوائي يعود بالمتصفح تلقائياً إلى الصفحة الرئيسية */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </FavoritesProvider>
  )
}

export default App