import { useContext, useEffect, useState } from "react"
import { AuthContext } from "../../../components/context/AuthContext"
import api from "../../../utils/api"
import './orders.css'
import PageTransition from "../../../components/PageTransition"

export default function MyOrders() {
    const { user } = useContext(AuthContext)
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const res = await api.post('/myOrders')
                setOrders(res.data.data || [])
            } catch (error) {
                console.error('Error fetching orders:', error)
            } finally {
                setLoading(false)
            }
        }

        if (user) {
            fetchOrders()
        }
    }, [user])

    if (!user) {
        return (
            <PageTransition>
                <div className="orders-container">
                    <div className="container">
                        <p>Please login to view your orders.</p>
                    </div>
                </div>
            </PageTransition>
        )
    }

    return (
        <PageTransition>
            <div className="orders-container">
                <div className="container">
                    <h1>My Orders</h1>
                    
                    {loading ? (
                        <p>Loading orders...</p>
                    ) : orders.length === 0 ? (
                        <p>No orders found.</p>
                    ) : (
                        <div className="orders-list">
                            {orders.map((order) => (
                                <div key={order.id} className="order-card">
                                    <div className="order-header">
                                        <h3>Order #{order.id}</h3>
                                        <span className={`status ${order.status}`}>{order.status}</span>
                                    </div>
                                    <div className="order-details">
                                        <p>Total: ${order.total_price}</p>
                                        <p>Payment: {order.payment_method || 'Balance'}</p>
                                        <p>Date: {new Date(order.created_at).toLocaleDateString()}</p>
                                        {order.userBalanceBefore !== undefined && (
                                            <p>Balance: ${order.userBalanceBefore} → ${order.userBalanceAfter}</p>
                                        )}
                                    </div>
                                    <div className="order-products">
                                        {order.products && order.products.map((product) => (
                                            <div key={product.id} className="order-product">
                                                <span>{product.name} x {product.pivot?.quantity || 1}</span>
                                                <span>${product.pivot?.price_at_purchase || product.price}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </PageTransition>
    )
}
