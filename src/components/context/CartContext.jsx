import { createContext, useEffect, useState, useContext } from "react"
import api from "../../utils/api"
import { AuthContext } from "./AuthContext"

export const CartContext = createContext()

export default function CartProvider({ children }) {
    const { updateUser } = useContext(AuthContext)

    const [cartItems, setCartItems] = useState(() => {
        const savedCart = localStorage.getItem('cartitems');
        return savedCart ? JSON.parse(savedCart) : []

    })

    //increaseQuantity

    const increaseQuantity = (id) => {
        setCartItems(prevItem => prevItem.map(item =>
            item.id === id ? { ...item, quantity: item.quantity + 1 } : item
        ))
    }

    //decreaseQuantity

    const decreaseQuantity = (id) => {
        setCartItems(prevItem => prevItem.map(item =>
            item.id === id && item.quantity > 1 ? { ...item, quantity: item.quantity - 1 } : item
        ))
    }

    //removeFromCart

    const removeFromCart = (id) => {
        setCartItems(prevItem => prevItem.filter(item => item.id !== id))
    }

    const addTocart = (item) => {
        setCartItems((prevItem) => [...prevItem, { ...item, quantity: 1 }])
    }

    // Sync cart with backend
    const syncCartWithBackend = async () => {
        const token = localStorage.getItem('token');
        if (!token) return;

        try {
            const res = await api.get('/cart');
            const backendCart = res.data;
            // Merge backend cart with local cart if needed
            if (backendCart && backendCart.length > 0) {
                setCartItems(backendCart);
            }
        } catch (error) {
            console.error('Error syncing cart:', error);
        }
    }

    // Add to backend cart
    const addToBackendCart = async (productId, quantity = 1) => {
        const token = localStorage.getItem('token');
        if (!token) return;

        try {
            await api.post(`/cart/add/${productId}`, { quantity });
        } catch (error) {
            console.error('Error adding to backend cart:', error);
        }
    }

    // Checkout function - sends local cart items directly to backend
    const checkout = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            throw new Error('Please login to checkout');
        }

        if (cartItems.length === 0) {
            throw new Error('Your cart is empty');
        }

        try {
            // Calculate total amount
            const totalAmount = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
            
            // Send cart items directly to checkout endpoint
            console.log('Sending cart items to checkout:', cartItems);
            const res = await api.post('/chackout', { 
                cart_items: cartItems.map(item => ({
                    id: item.id,
                    quantity: item.quantity,
                    price: item.price
                }))
            });
            console.log('Checkout response:', res.data);
            
            if (res.data.status) {
                setCartItems([]);
                localStorage.removeItem('cartitems');
                
                // Update user balance in frontend
                updateUser({ userBalance: (res.data.new_balance || 0) });
                
                return res.data;
            } else {
                throw new Error(res.data.message || res.data.massage || 'Checkout failed');
            }
        } catch (error) {
            console.error('Checkout error:', error);
            if (error.response) {
                console.error('Error response:', error.response.data);
                throw new Error(error.response.data.message || error.response.data.massage || 'Checkout failed');
            }
            throw error;
        }
    }

    useEffect(() => {
        localStorage.setItem('cartItems', JSON.stringify(cartItems))
    }, [cartItems])

    // Sync cart on mount if user is logged in
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            syncCartWithBackend();
        }
    }, [])

    return (
        <CartContext.Provider value={{ cartItems, addTocart, increaseQuantity, decreaseQuantity, removeFromCart, syncCartWithBackend, addToBackendCart, checkout }}>
            {children}
        </CartContext.Provider>
    )
}
