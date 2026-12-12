import HeroSlider from '../../components/HeroSlider'
import "./home.css"
import SlideProduct from '../../components/slideProducts/SlideProduct'
import { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FaCrown, FaStore, FaArrowRight } from 'react-icons/fa'
import SlideProductLoading from '../../components/slideProducts/SlideProductLoading'
import PageTransition from '../../components/PageTransition'
import AboutSection from "./AboutSection";
import BlogSection from "./BlogSection";
import ContactSection from "./ContactSection";
import VipModal from '../../components/header/VipModal'
import { AuthContext } from '../../components/context/AuthContext'
import api from '../../utils/api';

function Home() {
    const { user } = useContext(AuthContext)
    const [categories, setCategories] = useState([])
    const [productsByCategory, setProductsByCategory] = useState({})
    const [partnerProducts, setPartnerProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [showVipModal, setShowVipModal] = useState(false)

    useEffect(() => {
        const fetchHomeData = async () => {
            try {
                const [catRes, prodRes] = await Promise.all([
                    api.get('/category/index'),
                    api.get('/products'),
                ])

                const fetchedCategories = Array.isArray(catRes.data) ? catRes.data : []
                const allProducts = Array.isArray(prodRes.data) ? prodRes.data : []

                const grouped = {}
                fetchedCategories.forEach((cat) => {
                    grouped[cat.name] = allProducts.filter(
                        (product) =>
                            product.category_id === cat.id ||
                            product.category?.name?.toLowerCase() === cat.name?.toLowerCase()
                    )
                })

                const vendorItems = allProducts.filter(
                    (product) => product.user && !product.user.isAdmin
                )

                setCategories(fetchedCategories)
                setProductsByCategory(grouped)
                setPartnerProducts(vendorItems)
            } catch (error) {
                console.error("Error Fetching", error)
            } finally {
                setLoading(false)
            }
        }
        fetchHomeData()
    }, [])

    return (
        <PageTransition>
            <div>
                <HeroSlider />

                {loading ? (
                    <>
                        <SlideProductLoading />
                        <SlideProductLoading />
                    </>
                ) : (
                    <>
                        {categories.map((category, index) => {
                            const catProducts = productsByCategory[category.name] || []
                            if (catProducts.length === 0) return null

                            const sectionId = index === 0 ? "smartphones-section" : undefined
                            return (
                                <div key={category.id} id={sectionId}>
                                    <SlideProduct
                                        data={catProducts}
                                        title={category.name}
                                        subtitle={category.description || undefined}
                                        viewAllLink={`/category/${encodeURIComponent(category.name)}`}
                                    />
                                </div>
                            )
                        })}

                        <section id="partner-vendors-section" className="partner-home-section">
                            <div className="container">
                                <div className="partner-home-banner">
                                    <div className="partner-home-info">
                                        <span className="partner-home-badge"><FaStore /> Partner Marketplace</span>
                                        <h2>Partner Vendors</h2>
                                        <p>Explore products offered by our VIP Partner Vendors or activate VIP to sell yours.</p>
                                    </div>
                                    <div className="partner-home-actions">
                                        <Link to="/partner-vendors" className="partner-view-all-btn">
                                            View All <FaArrowRight />
                                        </Link>
                                        {user && !user.isAdmin && !user.is_vip && (
                                            <button
                                                type="button"
                                                onClick={() => setShowVipModal(true)}
                                                className="partner-vip-btn"
                                            >
                                                <FaCrown /> Become VIP Vendor
                                            </button>
                                        )}
                                        {user && !user.isAdmin && user.is_vip && (
                                            <Link to="/vendor/dashboard" className="partner-vip-btn">
                                                <FaStore /> Vendor Hub
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </div>
                            {partnerProducts.length > 0 && (
                                <SlideProduct
                                    data={partnerProducts}
                                    title="Featured Partner Products"
                                    subtitle="Handpicked items from verified VIP Partner Vendors."
                                />
                            )}
                        </section>
                    </>
                )}

                <AboutSection />
                <BlogSection />
                <ContactSection />

                {showVipModal && <VipModal onClose={() => setShowVipModal(false)} />}
            </div>
        </PageTransition>
    )
}

export default Home;