import { getImageUrl } from "../../utils/api";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import { useFavorites } from "../../components/context/FavoritesContext";

function ProductImages({ product }) {
    const { toggleFavorite, isFavorite } = useFavorites();
    const isItemFavorite = isFavorite(product.id);

    return (
        <div className="imgs_item">
            <div className="big_img">
                <img id="big_img" src={getImageUrl(product.image)} alt={product.name} />
                <button 
                    className={`favorite-btn ${isItemFavorite ? 'active' : ''}`}
                    onClick={() => toggleFavorite(product)}
                >
                    {isItemFavorite ? <FaHeart /> : <FaRegHeart />}
                </button>
            </div>
            <div className="sm_img">
                <div className="img_div_sm">
                    <img src={getImageUrl(product.image)} alt={product.name}
                        onClick={() => document.getElementById("big_img").src = getImageUrl(product.image)} />
                </div>
            </div>
        </div>
    )
}

export default ProductImages