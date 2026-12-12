import { useContext } from "react"
import { Link } from "react-router-dom"
import { useFavorites } from "../components/context/FavoritesContext"
import { getImageUrl } from "../utils/api"
import { FaHeart, FaShoppingCart, FaRegHeart } from "react-icons/fa"
import { CartContext } from "../components/context/CartContext"
import toast from "react-hot-toast"
import './Prefared.css'

export default function Prefared() {
    const { favorites, removeFromFavorites, isFavorite } = useFavorites()
    const { addTocart, addToBackendCart } = useContext(CartContext)

    const handleAddToCart = (product) => {
        addTocart(product)
        addToBackendCart(product.id)
        toast.success(
            <div className="toast-wrapper">
                <img src={getImageUrl(product.image)} alt="" className="toast-img" />
                <div className="toast-content">
                    <strong>{product.name}</strong>
                    <div>added to Cart</div>
                </div>
            </div>
        )
    }

    const handleRemoveFavorite = (productId) => {
        removeFromFavorites(productId)
        toast.success('Removed from favorites')
    }

    return (
        <div className="favorites-page">
            <div className="container">
                <div className="favorites-header">
                    <h1>My Favorites</h1>
                    <p className="subtitle">{favorites.length} items</p>
                </div>

                {favorites.length === 0 ? (
                    <div className="empty-state">
                        <FaRegHeart size={60} />
                        <h3>No favorites yet</h3>
                        <p>Start adding products to your favorites by clicking the heart icon!</p>
                        <Link to="/" className="browse-btn">Browse Products</Link>
                    </div>
                ) : (
                    <div className="favorites-grid">
                        {favorites.map(product => (
                            <div key={product.id} className="favorite-card">
                                <div className="card-image">
                                    <Link to={`/products/${product.id}`}>
                                        <img 
                                            src={getImageUrl(product.image)} 
                                            alt={product.name} 
                                        />
                                    </Link>
                                    <button 
                                        className="favorite-btn active"
                                        onClick={() => handleRemoveFavorite(product.id)}
                                    >
                                        <FaHeart />
                                    </button>
                                </div>
                                <div className="card-content">
                                    <Link to={`/products/${product.id}`} className="product-name">
                                        {product.name}
                                    </Link>
                                    <p className="product-brand">{product.brand}</p>
                                    <p className="product-price">
                                        ${product.discount && parseFloat(product.discount) > 0 ? product.discount : product.price}
                                        {product.discount && parseFloat(product.discount) > 0 && (
                                            <span className="original-price">${product.price}</span>
                                        )}
                                    </p>
                                    <div className="card-actions">
                                        <button 
                                            className="add-to-cart-btn"
                                            onClick={() => handleAddToCart(product)}
                                        >
                                            <FaShoppingCart /> Add to Cart
                                        </button>
                                        <button 
                                            className="remove-favorite-btn"
                                            onClick={() => handleRemoveFavorite(product.id)}
                                        >
                                            <FaHeart /> Remove
                                        </button>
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