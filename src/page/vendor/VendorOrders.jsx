import { useState, useEffect, useContext } from "react"
import { Link } from "react-router-dom"
import { AuthContext } from "../../components/context/AuthContext"
import api from "../../utils/api"
import toast from "react-hot-toast"
import { FaBox, FaUser, FaCalendar, FaDollarSign, FaFilter, FaSearch, FaCrown, FaArrowLeft, FaEdit } from "react-icons/fa"
import VipModal from "../../components/header/VipModal"
import '../admin/Orders.css'

export default function VendorOrders() {
    const { user } = useContext(AuthContext)
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [filterStatus, setFilterStatus] = useState('all')
    const [searchTerm, setSearchTerm] = useState('')
    const [showVipModal, setShowVipModal] = useState(false)
    const [editingOrder, setEditingOrder] = useState(null)
    const [newStatus, setNewStatus] = useState('')

    const isAuthorized = Boolean(user && (user.is_vip || user.isAdmin))

    useEffect(() => {
        if (!isAuthorized) {
            setLoading(false)
            return
        }
        fetchVendorOrders()
    }, [isAuthorized])

    const fetchVendorOrders = async () => {
        try {
            const res = await api.get('/vendor/orders')
            setOrders(res.data.data || res.data || [])
        } catch (error) {
            console.error('Error fetching vendor orders:', error)
            toast.error('Failed to fetch product orders')
        } finally {
            setLoading(false)
        }
    }

    const handleStatusUpdate = async (orderId) => {
        try {
            await api.put(`/vendor/orders/${orderId}`, { status: newStatus })
            toast.success('Order status updated successfully')
            setEditingOrder(null)
            setNewStatus('')
            fetchVendorOrders()
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update order status')
        }
    }

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending':
                return '#ff8500'
            case 'processing':
                return '#4facfe'
            case 'completed':
                return '#43e97b'
            case 'cancelled':
                return '#f5576c'
            default:
                return '#7b7b7b'
        }
    }

    const filteredOrders = orders.filter((order) => {
        const statusMatch = filterStatus === 'all' || order.status === filterStatus
        const term = searchTerm.toLowerCase()
        const searchMatch =
            term === '' ||
            order.user?.name?.toLowerCase().includes(term) ||
            order.products?.some((p) => p.name?.toLowerCase().includes(term))
        return statusMatch && searchMatch
    })

    if (!user) {
        return (
            <div className="admin-access-denied">
                <div className="access-denied-content">
                    <FaBox size={60} />
                    <h2>Sign In Required</h2>
                    <p>Please log in to view orders for your products.</p>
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
                    <p>Activate your VIP subscription to sell products and track My Product Orders.</p>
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

    const totalEarnings = filteredOrders.reduce(
        (sum, order) => sum + (parseFloat(order.vendor_total) || 0),
        0
    )

    return (
        <div className="orders-page">
            <div className="container">
                <div className="orders-header">
                    <div className="header-content">
                        <Link
                            to="/vendor/dashboard"
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                fontSize: '13px',
                                color: '#ff8500',
                                fontWeight: 600,
                                marginBottom: '6px'
                            }}
                        >
                            <FaArrowLeft /> Back to Vendor Hub
                        </Link>
                        <h1>My Product Orders</h1>
                        <p className="subtitle">Customer orders containing products you listed</p>
                    </div>
                    <div className="admin-balance">
                        <FaDollarSign />
                        <span>Filtered Earnings: ${totalEarnings.toFixed(2)}</span>
                    </div>
                </div>

                <div className="search-filter-section">
                    <div className="search-row">
                        <div className="search-input">
                            <FaSearch />
                            <input
                                type="text"
                                placeholder="Search by product or customer name..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="filter-section">
                        <FaFilter />
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="status-filter"
                        >
                            <option value="all">All Orders</option>
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div className="loading-state">
                        <p>Loading your product orders...</p>
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <div className="empty-state">
                        <FaBox size={60} />
                        <h3>No product orders yet</h3>
                        <p>When customers order your products, their orders will appear here.</p>
                    </div>
                ) : (
                    <div className="orders-grid">
                        {filteredOrders.map((order) => (
                            <div key={order.id} className="order-card">
                                <div className="order-header">
                                    <div className="order-info">
                                        <h3>Order #{order.id}</h3>
                                        <div className="order-meta">
                                            <span className="meta-item">
                                                <FaCalendar />
                                                {new Date(order.created_at).toLocaleDateString()}
                                            </span>
                                            <span className="meta-item">
                                                <FaUser />
                                                {order.user?.name || 'Customer'}
                                            </span>
                                        </div>
                                    </div>
                                    <div
                                        className="status-badge"
                                        style={{ backgroundColor: getStatusColor(order.status), color: '#fff' }}
                                    >
                                        {order.status}
                                    </div>
                                </div>

                                <div className="order-products">
                                    <h4>Your Ordered Products</h4>
                                    {order.products && order.products.length > 0 ? (
                                        <div className="products-list">
                                            {order.products.map((product) => (
                                                <div key={product.id} className="product-item">
                                                    <span className="product-name">{product.name}</span>
                                                    <span className="product-quantity">
                                                        x{product.pivot?.quantity || 1}
                                                    </span>
                                                    <span className="product-price">
                                                        ${product.pivot?.price_at_purchase || product.price}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p className="no-products">No products found</p>
                                    )}
                                </div>

                                <div className="order-footer">
                                    <div className="total-price">
                                        <FaDollarSign />
                                        <span>Your Share: ${parseFloat(order.vendor_total || 0).toFixed(2)}</span>
                                    </div>
                                    <div className="order-actions">
                                        {editingOrder === order.id ? (
                                            <div className="status-edit">
                                                <select
                                                    value={newStatus}
                                                    onChange={(e) => setNewStatus(e.target.value)}
                                                    className="status-select"
                                                >
                                                    <option value="pending">Pending</option>
                                                    <option value="processing">Processing</option>
                                                    <option value="completed">Completed</option>
                                                    <option value="cancelled">Cancelled</option>
                                                </select>
                                                <button
                                                    onClick={() => handleStatusUpdate(order.id)}
                                                    className="save-btn"
                                                >
                                                    Save
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setEditingOrder(null)
                                                        setNewStatus('')
                                                    }}
                                                    className="cancel-btn"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                onClick={() => {
                                                    setEditingOrder(order.id)
                                                    setNewStatus(order.status)
                                                }}
                                                className="edit-btn"
                                            >
                                                <FaEdit /> Update Status
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
