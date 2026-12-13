import { useState, useEffect, useContext } from "react"
import { AuthContext } from "../../components/context/AuthContext"
import { Link } from "react-router-dom"
import { FaBox, FaUsers, FaShoppingCart, FaDollarSign, FaChartBar, FaPlus, FaList, FaCog, FaTags, FaUserShield, FaWallet } from "react-icons/fa"
import api from "../../utils/api"
import toast from "react-hot-toast"
import './AdminDashboard.css'

export default function AdminDashboard() {
    const { user } = useContext(AuthContext)
    const [stats, setStats] = useState({
        totalProducts: 0,
        totalUsers: 0,
        totalOrders: 0,
        totalRevenue: 0
    })
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!user || !user.isAdmin) {
            return
        }
        fetchStats()
    }, [user])

    const fetchStats = async () => {
        try {
            setLoading(true)
            // Fetch products count
            const productsRes = await api.get('/admin/products')
            const productsCount = productsRes.data.data?.length || productsRes.data?.length || 0

            // Fetch users count
            const usersRes = await api.get('/admin/index')
            const usersCount = usersRes.data.data?.length || usersRes.data?.length || 0

            // Fetch orders count and revenue
            const ordersRes = await api.get('/admin/orders')
            const orders = ordersRes.data.data || ordersRes.data || []
            const ordersCount = orders.length
            const revenue = orders.reduce((sum, order) => sum + (parseFloat(order.total_price) || 0), 0)

            setStats({
                totalProducts: productsCount,
                totalUsers: usersCount,
                totalOrders: ordersCount,
                totalRevenue: revenue
            })
        } catch (error) {
            console.error('Error fetching stats:', error)
            toast.error('Failed to load dashboard statistics')
        } finally {
            setLoading(false)
        }
    }

    if (!user || !user.isAdmin) {
        return (
            <div className="admin-access-denied">
                <div className="access-denied-content">
                    <FaCog size={60} />
                    <h2>Access Denied</h2>
                    <p>Admin privileges required to access this page.</p>
                    <Link to="/">Return to Home</Link>
                </div>
            </div>
        )
    }

    return (
        <div className="admin-dashboard">
            <div className="container">
                <div className="dashboard-header">
                    <h1>Admin Dashboard</h1>
                    <p className="welcome-text">Welcome back, {user.name}!</p>
                </div>

                {loading ? (
                    <div className="loading-state">
                        <p>Loading dashboard statistics...</p>
                    </div>
                ) : (
                    <>
                        {/* Statistics Cards */}
                        <div className="stats-grid">
                            <div className="stat-card products">
                                <div className="stat-icon">
                                    <FaBox />
                                </div>
                                <div className="stat-info">
                                    <h3>{stats.totalProducts}</h3>
                                    <p>Total Products</p>
                                </div>
                            </div>

                            <div className="stat-card users">
                                <div className="stat-icon">
                                    <FaUsers />
                                </div>
                                <div className="stat-info">
                                    <h3>{stats.totalUsers}</h3>
                                    <p>Total Users</p>
                                </div>
                            </div>

                            <div className="stat-card orders">
                                <div className="stat-icon">
                                    <FaShoppingCart />
                                </div>
                                <div className="stat-info">
                                    <h3>{stats.totalOrders}</h3>
                                    <p>Total Orders</p>
                                </div>
                            </div>

                            <div className="stat-card revenue">
                                <div className="stat-icon">
                                    <FaDollarSign />
                                </div>
                                <div className="stat-info">
                                    <h3>${stats.totalRevenue.toFixed(2)}</h3>
                                    <p>Total Revenue</p>
                                </div>
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="quick-actions">
                            <h2>Quick Actions</h2>
                            <div className="actions-grid">
                                <Link to="/admin/products" className="action-card">
                                    <div className="action-icon">
                                        <FaPlus />
                                    </div>
                                    <h3>Add Product</h3>
                                    <p>Create a new product listing</p>
                                </Link>

                                <Link to="/admin/products" className="action-card">
                                    <div className="action-icon">
                                        <FaList />
                                    </div>
                                    <h3>Manage Products</h3>
                                    <p>View and edit all products</p>
                                </Link>

                                <Link to="/my-products" className="action-card">
                                    <div className="action-icon">
                                        <FaBox />
                                    </div>
                                    <h3>My Products</h3>
                                    <p>View your product inventory</p>
                                </Link>

                                <Link to="/admin/orders" className="action-card">
                                    <div className="action-icon">
                                        <FaShoppingCart />
                                    </div>
                                    <h3>View Orders</h3>
                                    <p>Manage customer orders</p>
                                </Link>

                                <Link to="/admin/categories" className="action-card">
                                    <div className="action-icon">
                                        <FaTags />
                                    </div>
                                    <h3>Manage Categories</h3>
                                    <p>Create and manage product categories</p>
                                </Link>

                                <Link to="/admin/users" className="action-card">
                                    <div className="action-icon">
                                        <FaUserShield />
                                    </div>
                                    <h3>Manage Users</h3>
                                    <p>View and manage user accounts</p>
                                </Link>

                                <Link to="/admin/deposits" className="action-card">
                                    <div className="action-icon">
                                        <FaWallet />
                                    </div>
                                    <h3>Deposit Requests</h3>
                                    <p>Review and approve Sham Cash deposits</p>
                                </Link>
                            </div>
                        </div>

                        {/* Recent Activity */}
                        <div className="recent-activity">
                            <h2>System Overview</h2>
                            <div className="activity-grid">
                                <div className="activity-item">
                                    <div className="activity-icon">
                                        <FaChartBar />
                                    </div>
                                    <div className="activity-content">
                                        <h4>Dashboard Statistics</h4>
                                        <p>Real-time overview of your e-commerce metrics</p>
                                    </div>
                                </div>

                                <div className="activity-item">
                                    <div className="activity-icon">
                                        <FaUsers />
                                    </div>
                                    <div className="activity-content">
                                        <h4>User Management</h4>
                                        <p>Monitor and manage user accounts</p>
                                    </div>
                                </div>

                                <div className="activity-item">
                                    <div className="activity-icon">
                                        <FaShoppingCart />
                                    </div>
                                    <div className="activity-content">
                                        <h4>Order Processing</h4>
                                        <p>Track and fulfill customer orders</p>
                                    </div>
                                </div>

                                <div className="activity-item">
                                    <div className="activity-icon">
                                        <FaCog />
                                    </div>
                                    <div className="activity-content">
                                        <h4>System Settings</h4>
                                        <p>Configure application settings</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}