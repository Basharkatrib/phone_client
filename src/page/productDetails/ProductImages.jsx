import { useEffect, useRef, useState } from "react";
import { getImageUrl } from "../../utils/api";
import { FaHeart, FaRegHeart, FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { useFavorites } from "../../components/context/FavoritesContext";

function ProductImages({ product }) {
    const { toggleFavorite, isFavorite } = useFavorites();
    const isItemFavorite = isFavorite(product.id);

    const gallery = (
        Array.isArray(product.images) && product.images.length
            ? product.images.map((img) => (typeof img === "string" ? img : img?.image))
            : [product.image]
    ).filter(Boolean).map(getImageUrl);

    const [activeIndex, setActiveIndex] = useState(0);
    const touchStartX = useRef(null);
    const thumbsRef = useRef(null);

    const total = gallery.length;
    const hasMany = total > 1;

    // إعادة الضبط عند تغيير المنتج
    useEffect(() => {
        setActiveIndex(0);
    }, [product.id]);

    // تمرير الصورة المصغرة النشطة لتظهر في المنتصف
    useEffect(() => {
        const activeThumb = thumbsRef.current?.children[activeIndex];
        activeThumb?.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
            inline: "center",
        });
    }, [activeIndex]);

    const goTo = (index) => {
        if (!total) return;
        setActiveIndex((index + total) % total); // تدوير: بعد الأخيرة تعود الأولى
    };
    const next = () => goTo(activeIndex + 1);
    const prev = () => goTo(activeIndex - 1);

    // السحب باللمس
    const handleTouchStart = (e) => {
        touchStartX.current = e.touches[0].clientX;
    };
    const handleTouchEnd = (e) => {
        if (touchStartX.current === null) return;
        const diff = touchStartX.current - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 50) {
            diff > 0 ? next() : prev();
        }
        touchStartX.current = null;
    };

    // الكيبورد
    const handleKeyDown = (e) => {
        if (e.key === "ArrowRight") next();
        if (e.key === "ArrowLeft") prev();
    };

    return (
        <div className="imgs_item">
            <div
                className="product_slider"
                tabIndex={0}
                onKeyDown={handleKeyDown}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
            >
                <div
                    className="slider_track"
                    style={{ transform: `translateX(-${activeIndex * 100}%)` }}
                >
                    {gallery.map((src, index) => (
                        <div className="slider_slide" key={`${src}-${index}`}>
                            <img
                                src={src}
                                alt={`${product.name} ${index + 1}`}
                                draggable={false}
                                loading={index === 0 ? "eager" : "lazy"}
                            />
                        </div>
                    ))}
                </div>

                <button
                    type="button"
                    className={`favorite-btn ${isItemFavorite ? "active" : ""}`}
                    onClick={() => toggleFavorite(product)}
                >
                    {isItemFavorite ? <FaHeart /> : <FaRegHeart />}
                </button>

                {hasMany && (
                    <>
                        <button
                            type="button"
                            className="slider_arrow slider_arrow_prev"
                            onClick={prev}
                            aria-label="Previous image"
                        >
                            <FaChevronLeft />
                        </button>
                        <button
                            type="button"
                            className="slider_arrow slider_arrow_next"
                            onClick={next}
                            aria-label="Next image"
                        >
                            <FaChevronRight />
                        </button>

                        <span className="slider_counter">
                            {activeIndex + 1} / {total}
                        </span>

                        <div className="slider_dots">
                            {gallery.map((_, index) => (
                                <button
                                    type="button"
                                    key={index}
                                    className={`slider_dot ${index === activeIndex ? "active" : ""}`}
                                    onClick={() => goTo(index)}
                                    aria-label={`Go to image ${index + 1}`}
                                />
                            ))}
                        </div>
                    </>
                )}
            </div>

            {hasMany && (
                <div className="sm_img" ref={thumbsRef}>
                    {gallery.map((src, index) => (
                        <div
                            key={`${src}-${index}`}
                            className={`img_div_sm ${index === activeIndex ? "active" : ""}`}
                            onClick={() => goTo(index)}
                        >
                            <img src={src} alt={`${product.name} thumbnail ${index + 1}`} />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default ProductImages;