import { useContext } from "react";
import { FaShare, FaStar } from "react-icons/fa"
import { FaRegStarHalfStroke } from "react-icons/fa6"
import { TiShoppingCart } from "react-icons/ti"
import { CartContext } from "../../components/context/CartContext";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { getImageUrl } from "../../utils/api";

function ProductInfo({ product }) {

    const { cartItems, addTocart, addToBackendCart } = useContext(CartContext);

    const isInCart = cartItems.some(i => i.id === product.id);

    const navigate = useNavigate()


    const handleAddToCart = () => {
        addTocart(product)
        // Sync with backend if user is logged in
        addToBackendCart(product.id)

        toast.success(
            <div className="toast-wrapper">
                <img src={getImageUrl(product.image)} alt="" className="toast-img" />
                <div className="toast-content">
                    <strong>{product.name}</strong>
                    <div>added to Cart</div>
                </div>
            </div>
            , { duration: 3500 }
        )
    }


    const isPartnerVendor = Boolean(product.user && !product.user.isAdmin);
    const hasDiscount = product.discount && parseFloat(product.discount) > 0;
    const effectivePrice = hasDiscount ? product.discount : product.price;

    return (
        <div className="details_item">
            <h1 className="name">{product.name}</h1>
            <div className="stars">
                <FaStar />
                <FaStar />
                <FaStar />
                <FaStar />
                <FaRegStarHalfStroke />
            </div>
            <p className="price">
                ${effectivePrice}
                {hasDiscount && <span style={{ textDecoration: 'line-through', color: '#7b7b7b', fontSize: '16px', marginLeft: '10px' }}>${product.price}</span>}
            </p>
            <h5>Brand: <span>{product.brand}</span></h5>
            {isPartnerVendor && (
                <h5>Partner Vendor: <span>{product.user.name}</span></h5>
            )}
            <p className="desc"> {product.description}</p>
            <h5 className="stock">Hurry Up! Only <span>{product.stock_quantity}</span> products left in stock.</h5>
            <button onClick={handleAddToCart} className={`btn ${isInCart ? 'in-cart' : ''}`}>
                {isInCart ? 'item in cart' : "Add to cart"} <TiShoppingCart />
            </button>
            <div className="icons">
                <span><FaShare /></span>
            </div>
        </div>
    )
}

export default ProductInfo