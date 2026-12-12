import { useState, useEffect, useContext } from "react"
import { AuthContext } from "../../components/context/AuthContext"
import api from "../../utils/api"
import toast from "react-hot-toast"
import { FaBox, FaUser, FaCalendar, FaDollarSign, FaEdit, FaFilter, FaWallet, FaSearch } from "react-icons/fa"
import './Orders.css'

export default function Orders() {
    const { user } = useContext(AuthContext)
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [filterStatus, setFilterStatus] = useState('all')
    const [editingOrder, setEditingOrder] = useState(null)
    const [newStatus, setNewStatus] = useState('')
    const [adminBalance, setAdminBalance] = useState(0)
    const [searchName, setSearchName] = useState('')
    const [searchBrand, setSearchBrand] = useState('')
    const [searchMinPrice, setSearchMinPrice] = useState('')
    const [searchMaxPrice, setSearchMaxPrice] = useState('')

    useEffect(() => {
        if (!user || !user.isAdmin) {
            return
        }
        fetchOrders()
        fetchAdminBalance()
    }, [user])

    const fetchOrders = async () => {
        try {
            const res = await api.get('/admin/orders')
            setOrders(res.data.data || res.data || [])
        } catch (error) {
            console.error('Error fetching orders:', error)
            toast.error('Failed to fetch orders')
        } finally {
            setLoading(false)
        }
    }

    const fetchAdminBalance = async () => {
        try {
            const res = await api.get('/admin/balance')
            setAdminBalance(res.data.balance || 0)
        } catch (error) {
            console.error('Error fetching admin balance:', error)
        }
    }

    const handleStatusUpdate = async (orderId) => {
        try {
            const res = await api.put(`/admin/orders/${orderId}`, {
                status: newStatus
            })
            toast.success('Order status updated successfully')
            setEditingOrder(null)
            setNewStatus('')
            fetchOrders()
        } catch (error) {
            toast.error('Failed to update order status')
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

    const getStatusBadge = (status) => {
        return {
            backgroundColor: getStatusColor(status),
            color: '#fff'
        }
    }

    const filteredOrders = orders.filter(order => {
        // Filter by status
        const statusMatch = filterStatus === 'all' || order.status === filterStatus
        
        // Filter by product name
        const nameMatch = searchName === '' || order.products?.some(product => 
            product.name?.toLowerCase().includes(searchName.toLowerCase())
        )
        
        // Filter by brand
        const brandMatch = searchBrand === '' || order.products?.some(product => 
            product.brand?.toLowerCase().includes(searchBrand.toLowerCase())
        )
        
        // Filter by price range
        let priceMatch = true
        if (searchMinPrice !== '' || searchMaxPrice !== '') {
            const minPrice = searchMinPrice !== '' ? parseFloat(searchMinPrice) : 0
            const maxPrice = searchMaxPrice !== '' ? parseFloat(searchMaxPrice) : Infinity
            priceMatch = order.total_price >= minPrice && order.total_price <= maxPrice
        }
        
        return statusMatch && nameMatch && brandMatch && priceMatch
    })

    if (!user || !user.isAdmin) {
        return (
            <div className="admin-access-denied">
                <div className="access-denied-content">
                    <FaBox size={60} />
                    <h2>Access Denied</h2>
                    <p>Admin privileges required to access this page.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="orders-page">
            <div className="container">
                <div className="orders-header">
                    <div className="header-content">
                        <h1>Order Management</h1>
                        <p className="subtitle">View and manage all customer orders</p>
                    </div>
                    <div className="admin-balance">
                        <FaWallet />
                        <span>Balance: ${adminBalance || 0}</span>
                    </div>
                </div>

                <div className="search-filter-section">
                    <div className="search-row">
                        <div className="search-input">
                            <FaSearch />
                            <input
                                type="text"
                                placeholder="Search by product name..."
                                value={searchName}
                                onChange={(e) => setSearchName(e.target.value)}
                            />
                        </div>
                        <div className="search-input">
                            <FaSearch />
                            <input
                                type="text"
                                placeholder="Search by brand..."
                                value={searchBrand}
                                onChange={(e) => setSearchBrand(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="price-range">
                        <input
                            type="number"
                            placeholder="Min Price"
                            value={searchMinPrice}
                            onChange={(e) => setSearchMinPrice(e.target.value)}
                            className="price-input"
                        />
                        <span>-</span>
                        <input
                            type="number"
                            placeholder="Max Price"
                            value={searchMaxPrice}
                            onChange={(e) => setSearchMaxPrice(e.target.value)}
                            className="price-input"
                        />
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
                        <p>Loading orders...</p>
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <div className="empty-state">
                        <FaBox size={60} />
                        <h3>No orders found</h3>
                        <p>Try changing the filter or wait for new orders</p>
                    </div>
                ) : (
                    <div className="orders-grid">
                        {filteredOrders.map(order => (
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
                                                {order.user?.name || 'Unknown User'}
                                            </span>
                                        </div>
                                    </div>
                                    <div 
                                        className="status-badge"
                                        style={getStatusBadge(order.status)}
                                    >
                                        {order.status}
                                    </div>
                                </div>

                                <div className="order-products">
                                    <h4>Products</h4>
                                    {order.products && order.products.length > 0 ? (
                                        <div className="products-list">
                                            {order.products.map(product => (
                                                <div key={product.id} className="product-item">
                                                    <span className="product-name">
                                                        {product.name}
                                                        {product.user && !product.user.isAdmin && (
                                                            <span style={{
                                                                marginLeft: '8px',
                                                                fontSize: '11px',
                                                                padding: '2px 7px',
                                                                borderRadius: '10px',
                                                                background: '#fff3e0',
                                                                color: '#e17501',
                                                                fontWeight: 600
                                                            }}>
                                                                Partner: {product.user.name}
                                                            </span>
                                                        )}
                                                    </span>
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
                                        <p className="no-products">No products in this order</p>
                                    )}
                                </div>

                                <div className="order-footer">
                                    <div className="total-price">
                                        <FaDollarSign />
                                        <span>Total: ${order.total_price}</span>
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