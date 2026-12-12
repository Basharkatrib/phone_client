import { useState, useEffect, useContext } from "react"
import { Link } from "react-router-dom"
import { AuthContext } from "../../components/context/AuthContext"
import { FaBox, FaShoppingCart, FaDollarSign, FaPlus, FaList, FaCrown, FaStore, FaBoxes, FaTags } from "react-icons/fa"
import VipModal from "../../components/header/VipModal"
import api from "../../utils/api"
import toast from "react-hot-toast"
import '../admin/AdminDashboard.css'

export default function VendorDashboard() {
    const { user } = useContext(AuthContext)
    const [stats, setStats] = useState({
        totalProducts: 0,
        totalCategories: 0,
        totalStock: 0,
        totalOrders: 0,
        totalRevenue: 0
    })
    const [loading, setLoading] = useState(true)
    const [showVipModal, setShowVipModal] = useState(false)

    const isAuthorized = Boolean(user && (user.is_vip || user.isAdmin))

    useEffect(() => {
        if (!isAuthorized) {
            setLoading(false)
            return
        }
        fetchStats()
    }, [isAuthorized])

    const fetchStats = async () => {
        try {
            setLoading(true)
            const [productsRes, categoriesRes, ordersRes] = await Promise.all([
                api.get('/vendor/products'),
                api.get('/vendor/categories'),
                api.get('/vendor/orders')
            ])

            const products = Array.isArray(productsRes.data) ? productsRes.data : (productsRes.data.data || [])
            const categories = Array.isArray(categoriesRes.data) ? categoriesRes.data : (categoriesRes.data.data || [])
            const orders = ordersRes.data.data || ordersRes.data || []

            const totalStock = products.reduce((sum, p) => sum + (parseInt(p.stock_quantity, 10) || 0), 0)
            const totalRevenue = orders.reduce((sum, o) => sum + (parseFloat(o.vendor_total) || 0), 0)

            setStats({
                totalProducts: products.length,
                totalCategories: categories.length,
                totalStock,
                totalOrders: orders.length,
                totalRevenue
            })
        } catch (error) {
            console.error('Error fetching vendor stats:', error)
            toast.error('Failed to load vendor dashboard statistics')
        } finally {
            setLoading(false)
        }
    }

    if (!user) {
        return (
            <div className="admin-access-denied">
                <div className="access-denied-content">
                    <FaStore size={60} />
                    <h2>Sign In Required</h2>
                    <p>Please log in to access the Partner Vendor Hub.</p>
                    <Link to="/login">Login</Link>
                </div>
            </div>
        )
    }

    if (!isAuthorized) {
        return (
            <div className="admin-access-denied">
                <div className="access-denied-content">
                    <FaCrown size={60} color="#ff8500" />
                    <h2>VIP Subscription Required</h2>
                    <p>Activate your VIP subscription to unlock your Partner Vendor dashboard and start selling products.</p>
                    <button
                        type="button"
                        onClick={() => setShowVipModal(true)}
                        style={{
                            padding: '12px 24px',
                            background: 'linear-gradient(135deg, #ff8500, #e17501)',
                            color: '#fff',
                            borderRadius: '8px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            border: 'none',
                            marginTop: '10px'
                        }}
                    >
                        Activate VIP Subscription ($99)
                    </button>
                </div>
                {showVipModal && <VipModal onClose={() => setShowVipModal(false)} />}
            </div>
        )
    }

    return (
        <div className="admin-dashboard">
            <div className="container">
                <div className="dashboard-header">
                    <h1>Partner Vendor Hub</h1>
                    <p className="welcome-text">
                        Welcome, {user.name}! Manage your VIP products and track customer orders.
                    </p>
                </div>

                {loading ? (
                    <div className="loading-state">
                        <p>Loading vendor statistics...</p>
                    </div>
                ) : (
                    <>
                        <div className="stats-grid">
                            <div className="stat-card products">
                                <div className="stat-icon">
                                    <FaBox />
                                </div>
                                <div className="stat-info">
                                    <h3>{stats.totalProducts}</h3>
                                    <p>My Products</p>
                                </div>
                            </div>

                            <div className="stat-card users">
                                <div className="stat-icon">
                                    <FaBoxes />
                                </div>
                                <div className="stat-info">
                                    <h3>{stats.totalStock}</h3>
                                    <p>Total Stock Units</p>
                                </div>
                            </div>

                            <div className="stat-card orders">
                                <div className="stat-icon">
                                    <FaShoppingCart />
                                </div>
                                <div className="stat-info">
                                    <h3>{stats.totalOrders}</h3>
                                    <p>My Product Orders</p>
                                </div>
                            </div>

                            <div className="stat-card revenue">
                                <div className="stat-icon">
                                    <FaDollarSign />
                                </div>
                                <div className="stat-info">
                                    <h3>${stats.totalRevenue.toFixed(2)}</h3>
                                    <p>Product Sales Revenue</p>
                                </div>
                            </div>
                        </div>

                        <div className="quick-actions">
                            <h2>Vendor Actions</h2>
                            <div className="actions-grid">
                                <Link to="/vendor/categories" className="action-card">
                                    <div className="action-icon">
                                        <FaTags />
                                    </div>
                                    <h3>My Categories ({stats.totalCategories})</h3>
                                    <p>Create &amp; manage your own product categories</p>
                                </Link>

                                <Link to="/vendor/products" className="action-card">
                                    <div className="action-icon">
                                        <FaPlus />
                                    </div>
                                    <h3>Add &amp; Manage Products</h3>
                                    <p>Create listings, set prices, discounts &amp; stock</p>
                                </Link>

                                <Link to="/vendor/orders" className="action-card">
                                    <div className="action-icon">
                                        <FaShoppingCart />
                                    </div>
                                    <h3>My Product Orders</h3>
                                    <p>View incoming orders for your products</p>
                                </Link>

                                <Link to="/partner-vendors" className="action-card">
                                    <div className="action-icon">
                                        <FaStore />
                                    </div>
                                    <h3>Partner Vendors Store</h3>
                                    <p>Preview your products in the Partner Vendors section</p>
                                </Link>

                                <Link to="/orders" className="action-card">
                                    <div className="action-icon">
                                        <FaList />
                                    </div>
                                    <h3>My Personal Purchases</h3>
                                    <p>Orders you placed as a customer</p>
                                </Link>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}
