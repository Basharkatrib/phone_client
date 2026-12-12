import { FaCheck, FaCartArrowDown, FaRegHeart, FaHeart, FaStore } from "react-icons/fa";
import { Link } from "react-router-dom";
import { useContext } from "react";
import { CartContext } from "../context/CartContext";
import { useFavorites } from "../context/FavoritesContext";
import toast from "react-hot-toast";
import { getImageUrl } from "../../utils/api";

function Product({ item }) {
    const { cartItems, addTocart, addToBackendCart } = useContext(CartContext);
    const { toggleFavorite, isFavorite } = useFavorites();

    const isInCart = cartItems.some(i => i.id === item.id);
    const isItemFavorite = isFavorite(item.id);
    const isPartnerVendorProduct = Boolean(item.user && !item.user.isAdmin);
    const priceNum = parseFloat(item.price || 0);
    const discountNum = parseFloat(item.discount || 0);
    const hasDiscount = discountNum > 0 && discountNum < priceNum;
    const effectivePrice = hasDiscount ? discountNum : priceNum;
    const discountPercent = hasDiscount ? Math.round(((priceNum - discountNum) / priceNum) * 100) : 0;
    const stockQty = item.stock_quantity !== undefined && item.stock_quantity !== null ? parseInt(item.stock_quantity, 10) : 1;
    const isOutOfStock = stockQty <= 0;

    const handleAddToCart = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (isInCart || isOutOfStock) return;

        addTocart(item);
        addToBackendCart(item.id);

        toast.success(
            <div className="toast-wrapper">
                <img src={getImageUrl(item.image)} alt="" className="toast-img" />
                <div className="toast-content">
                    <strong>{item.name}</strong>
                    <div>added to Cart</div>
                </div>
            </div>,
            { duration: 3000 }
        );
    };

    const handleToggleFavorite = (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(item);
    };

    return (
        <div className={`product ${isInCart ? 'in-cart' : ''}`}>
            <div className="product_media">
                <div className="product_badges_top">
                    {hasDiscount && (
                        <span className="discount_badge">-{discountPercent}%</span>
                    )}
                    {isPartnerVendorProduct && (
                        <span className="vendor_tag" title={`Sold by Partner: ${item.user.name}`}>
                            <FaStore /> {item.user.name}
                        </span>
                    )}
                </div>

                <button
                    type="button"
                    className={`btn_favorite_top ${isItemFavorite ? 'active' : ''}`}
                    onClick={handleToggleFavorite}
                    title={isItemFavorite ? 'Remove from favorites' : 'Add to favorites'}
                >
                    {isItemFavorite ? <FaHeart /> : <FaRegHeart />}
                </button>

                <Link to={`/products/${item.id}`} className="img_product">
                    <img src={getImageUrl(item.image)} alt={item.name} loading="lazy" />
                </Link>
            </div>

            <div className="product_body">
                <div className="product_eyebrow">
                    <span>{item.brand || 'Brand'}</span>
                    {item.category?.name && (
                        <>
                            <span className="dot">•</span>
                            <span>{item.category.name}</span>
                        </>
                    )}
                </div>

                <Link to={`/products/${item.id}`} className="name_product">
                    {item.name}
                </Link>

                <div className="product_stock_row">
                    <span className={`stock_pill ${isOutOfStock ? 'out' : stockQty <= 5 ? 'low' : 'ok'}`}>
                        {isOutOfStock ? 'Out of Stock' : stockQty <= 5 ? `Only ${stockQty} left` : 'In Stock'}
                    </span>
                </div>

                <div className="product_price_row">
                    <span className="price_now">${effectivePrice.toFixed(2)}</span>
                    {hasDiscount && (
                        <span className="old_price">${priceNum.toFixed(2)}</span>
                    )}
                </div>

                <button
                    type="button"
                    className={`card_add_btn ${isInCart ? 'added' : ''}`}
                    onClick={handleAddToCart}
                    disabled={isInCart || isOutOfStock}
                >
                    {isInCart ? (
                        <>
                            <FaCheck /> In Cart
                        </>
                    ) : isOutOfStock ? (
                        'Unavailable'
                    ) : (
                        <>
                            <FaCartArrowDown /> Add to Cart
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}

export default Product;
