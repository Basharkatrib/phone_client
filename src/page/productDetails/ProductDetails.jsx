import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import "./productdetails.css";
import SlideProduct from "../../components/slideProducts/SlideProduct";
import ProductDetailsLoading from "./ProductDetailsLoading";
import SlideProductLoading from "../../components/slideProducts/SlideProductLoading";
import ProductImages from "./ProductImages";
import ProductInfo from "./ProductInfo";
import PageTransition from "../../components/PageTransition";
import api from "../../utils/api";

function ProductDetails() {
    const { id } = useParams();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [loadingRelatedProducts, setLoadingRelatedProducts] = useState(true);

    useEffect(() => {
        const fetchProduct = async () => {
            setLoading(true);
            try {
                const res = await api.get(`/product/show/${id}`);
                setProduct(res.data.data);
            } catch (error) {
                console.error(error);
                setProduct(null);
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [id]);

    useEffect(() => {
        if (!product) return;
        const fetchRelatedProducts = async () => {
            setLoadingRelatedProducts(true);
            try {
                const res = await api.get("/products");
                const allProducts = res.data;

                // فلترة المنتجات حسب التصنيف (مع استثناء المنتج الحالي)
                const related = allProducts.filter(
                    (p) =>
                        p.category?.name === product.category?.name &&
                        p.id !== product.id
                );

                setRelatedProducts(related);
            } catch (error) {
                console.error(error);
            } finally {
                setLoadingRelatedProducts(false);
            }
        };
        fetchRelatedProducts();
    }, [product?.category?.name, product?.id]);

    if (!loading && !product) return <p>Product Not Found</p>;

    const categoryName = product?.category?.name || "";

    return (
        <PageTransition key={id}>
            <div>
                {loading ? (
                    <ProductDetailsLoading />
                ) : (
                    <div className="item_details">
                        <div className="container">
                            <ProductImages product={product} />
                            <ProductInfo product={product} />
                        </div>
                    </div>
                )}

                {loading || loadingRelatedProducts ? (
                    <SlideProductLoading />
                ) : (
                    <SlideProduct
                        key={categoryName}
                        data={relatedProducts}
                        title={categoryName}
                    />
                )}
            </div>
        </PageTransition>
    );
}

export default ProductDetails;