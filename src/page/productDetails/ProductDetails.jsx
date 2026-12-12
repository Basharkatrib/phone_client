import { useEffect, useState } from "react";
import { useParams } from "react-router-dom"
import "./productdetails.css"
import SlideProduct from "../../components/slideProducts/SlideProduct";
import ProductDetailsLoading from "./ProductDetailsLoading";
import SlideProductLoading from "../../components/slideProducts/SlideProductLoading";
import ProductImages from "./ProductImages";
import ProductInfo from "./ProductInfo";
import PageTransition from "../../components/PageTransition";
import api from "../../utils/api";

function ProductDetails() {

    const { id } = useParams()

    const [product, setProduct] = useState(null)
    const [loading, setLoading] = useState(true)
    const [relatedProducts, setRelatedProducts] = useState([])
    const [loadingrelatedProducts, setLoadingRelatedProducts] = useState(true)


    useEffect(() => {
        const fetchproduct = async () => {
            try {
                const res = await api.get(`/product/show/${id}`);
                const data = res.data.data
                setProduct(data)
                setLoading(false)
            } catch (error) {
                console.log(error);
            }
        }
        fetchproduct()
    }, [id])

    useEffect(() => {
        if (!product) return
        const fetchRelatedProducts = async () => {
            try {
                const res = await api.get('/products');
                const allProducts = res.data;
                
                // Filter products by category (excluding current product)
                const related = allProducts.filter(p => 
                    p.category?.name === product.category?.name && p.id !== product.id
                );
                
                setRelatedProducts(related);
            } catch (error) {
                console.error(error);
            } finally {
                setLoadingRelatedProducts(false);
            }
        };
        fetchRelatedProducts();
    }, [product?.category, product?.id])

    if (!product) return <p>Product Not Found</p>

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
                {loadingrelatedProducts ? (
                    <SlideProductLoading />
                ) : (
                    <SlideProduct
                        key={product.category}
                        data={relatedProducts}
                        title={product.category} />
                )}
            </div>
        </PageTransition>
    );
}

export default ProductDetails