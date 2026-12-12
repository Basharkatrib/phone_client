import { useContext, useState } from "react"
import { Link } from "react-router-dom"
import Logo from '../../img/logo.png'
import { FaRegHeart, FaWallet, FaTachometerAlt, FaCrown, FaStore } from "react-icons/fa";
import { TiShoppingCart } from "react-icons/ti";
import { PiSignInBold } from "react-icons/pi";
import { FaUserPlus } from "react-icons/fa6";
import './header.css'
import { CartContext } from "../context/CartContext";
import { AuthContext } from "../context/AuthContext";
import { useFavorites } from "../context/FavoritesContext";
import SearchBox from "./SearchBox";
import DepositModal from "./DepositModal";
import VipModal from "./VipModal";

function TopHeader() {

    const { cartItems } = useContext(CartContext)
    const { user, logout } = useContext(AuthContext)
    const { favorites } = useFavorites()
    const [showDepositModal, setShowDepositModal] = useState(false)
    const [showVipModal, setShowVipModal] = useState(false)

    const getRoleLabel = () => {
        if (user?.isAdmin) return 'Admin'
        if (user?.is_vip) return 'VIP Partner'
        return 'User'
    }

    return (
        <div className="top_header">
            <div className="container">
                <Link className="logo" to='/'>
                    <img src={Logo} alt="" />
                </Link>

                <SearchBox />

                <div className="header_icons">
                    <div className="icon">
                        <Link to="/favorites">
                            <FaRegHeart />
                            <span className="count">{favorites.length}</span>
                        </Link>
                    </div>
                    <div className="icon">
                        <Link to="/cart">
                            <TiShoppingCart />
                            <span className="count">{cartItems.length}</span>
                        </Link>
                    </div>
                    {user ? (
                        <div className="user_info">
                            <span className="user_name">{user.name}</span>
                            <span className={`user_role ${user.is_vip && !user.isAdmin ? 'vip_badge' : ''}`}>
                                {user.is_vip && !user.isAdmin && <FaCrown />}
                                {getRoleLabel()}
                            </span>
                            <span className="user_balance">Balance: ${user.userBalance || 0}</span>
                            {user.isAdmin && (
                                <Link to="/admin/dashboard" className="admin_link">
                                    <FaTachometerAlt /> Dashboard
                                </Link>
                            )}
                            {!user.isAdmin && user.is_vip && (
                                <Link to="/vendor/dashboard" className="vendor_link">
                                    <FaStore /> Vendor Hub
                                </Link>
                            )}
                            {!user.isAdmin && !user.is_vip && (
                                <button onClick={() => setShowVipModal(true)} className="vip_upgrade_btn">
                                    <FaCrown /> VIP Plan
                                </button>
                            )}
                            <button onClick={() => setShowDepositModal(true)} className="deposit_btn">
                                <FaWallet /> Deposit
                            </button>
                            <Link to="/orders" className="orders_link">My Orders</Link>
                            <button onClick={logout} className="logout_btn">Logout</button>
                        </div>
                    ) : (
                        <div className="auth_icons">
                            <Link to="/login" className="icon"><PiSignInBold /></Link>
                            <Link to="/register" className="icon"><FaUserPlus /></Link>
                        </div>
                    )}
                </div>
            </div>
            {showDepositModal && (
                <DepositModal 
                    onClose={() => setShowDepositModal(false)} 
                />
            )}
            {showVipModal && (
                <VipModal
                    onClose={() => setShowVipModal(false)}
                />
            )}
        </div>
    )
}

export default TopHeader