import { useContext, useState, useEffect } from "react"
import { CartContext } from "../../../components/context/CartContext"
import { AuthContext } from "../../../components/context/AuthContext"
import { FaTrashAlt } from "react-icons/fa";
import './cart.css'
import PageTransition from "../../../components/PageTransition";
import { getImageUrl } from "../../../utils/api";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../../utils/api";

export default function Cart() {

    const { cartItems, increaseQuantity, decreaseQuantity, removeFromCart, checkout } = useContext(CartContext)
    const { user } = useContext(AuthContext)
    const [loading, setLoading] = useState(false)
    const [orders, setOrders] = useState([])
    const [ordersLoading, setOrdersLoading] = useState(false)
    const navigate = useNavigate()

    // Use discount when it is a valid positive number, otherwise fall back to price
    const getItemPrice = (item) => {
        const discount = parseFloat(item.discount)
        const price = parseFloat(item.price)
        return !isNaN(discount) && discount > 0 ? discount : (isNaN(price) ? 0 : price)
    }

    const total = cartItems.reduce((acc, item) => acc + getItemPrice(item) * item.quantity, 0)

    // Fetch user orders
    useEffect(() => {
        const fetchOrders = async () => {
            if (!user) return;
            
            setOrdersLoading(true)
            try {
                const res = await api.post('/myOrders');
                setOrders(res.data.data || []);
                console.log(res.data.data)
            } catch (error) {
                console.error('Error fetching orders:', error)
            } finally {
                setOrdersLoading(false)
            }
        }

        fetchOrders()
    }, [user])

    const handleCheckout = async () => {
        if (cartItems.length === 0) {
            toast.error('Your cart is empty')
            return
        }

        setLoading(true)
        try {
            const result = await checkout()
            toast.success('Order placed successfully!')
            navigate('/')
        } catch (error) {
            toast.error(error.message || 'Checkout failed. Please try again.')
        } finally {
            setLoading(false)
        }
    }
    return (
        <PageTransition>
            <div className="checkout">
                <div className="ordersummary">
                    <h1>Order Summary</h1>

                    <div className="items">
                        {cartItems.length === 0 ? (
                            <p>Your cart is empty.</p>
                        ) : (
                            cartItems.map((item, index) => (
                                <div className="item_cart" key={index}>
                                    <div className="image_name">
                                        <div className="img_item">
                                            <img src={getImageUrl(item.image)} alt="" />
                                        </div>

                                        <div className="content">
                                            <h4>{item.name}</h4>
                                            <p className="price_item">${getItemPrice(item)}</p>
                                            <div className="quantity_control">
                                                <button onClick={() => decreaseQuantity(item.id)}>-</button>
                                                <span className="quantity">{item.quantity}</span>
                                                <button onClick={() => increaseQuantity(item.id)}>+</button>
                                            </div>
                                        </div>

                                    </div>
                                    <button onClick={() => removeFromCart(item.id)} className="delete_item" ><FaTrashAlt /></button>
                                </div>
                            ))
                        )}
                    </div>
                    <div className="button_summary">
                        <div className="shop_table">
                            <p>Total:</p>
                            <span className="total_checkout">${total.toFixed(2)}</span>
                        </div>

                        <div className="button_div">
                            <button type="submit" onClick={handleCheckout} disabled={loading}>
                                {loading ? 'Processing...' : 'Place Order'}
                            </button>
                        </div>
                    </div>
                    
                    {/* Orders History Section */}
                    {user && orders.length > 0 && (
                        <div className="orders_history">
                            <h2>All Orders</h2>
                            {ordersLoading ? (
                                <p>Loading orders...</p>
                            ) : (
                                <div className="orders_list">
                                    {orders.map((order) => (
                                        <div key={order.id} className="order_item">
                                            <div className="order_header">
                                                <span className="order_id">Order #{order.id}</span>
                                                <span className={`order_status ${order.status}`}>{order.status}</span>
                                            </div>
                                            <div className="order_details">
                                                <span className="order_total">${order.total_price}</span>
                                                <span className="order_date">{new Date(order.created_at).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </PageTransition>
    )
}
