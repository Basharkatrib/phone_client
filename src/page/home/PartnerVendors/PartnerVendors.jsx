import { useContext, useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { FaCrown, FaSearch, FaStore, FaTimes } from "react-icons/fa"
import PageTransition from "../../../components/PageTransition"
import Product from "../../../components/slideProducts/Product"
import SlideProductLoading from "../../../components/slideProducts/SlideProductLoading"
import { AuthContext } from "../../../components/context/AuthContext"
import VipModal from "../../../components/header/VipModal"
import api from "../../../utils/api"
import './PartnerVendors.css'

const getEffectivePrice = (product) => {
    const p = parseFloat(product.price || 0)
    const d = parseFloat(product.discount || 0)
    return d > 0 && d < p ? d : p
}

export default function PartnerVendors() {
    const { user } = useContext(AuthContext)
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedVendor, setSelectedVendor] = useState('all')
    const [selectedCategory, setSelectedCategory] = useState('all')
    const [sortBy, setSortBy] = useState('latest')
    const [showVipModal, setShowVipModal] = useState(false)

    useEffect(() => {
        const fetchPartnerProducts = async () => {
            try {
                const res = await api.get('/products')
                const allProducts = Array.isArray(res.data) ? res.data : []
                const partnerProducts = allProducts.filter(
                    (product) => product.user && !product.user.isAdmin
                )
                setProducts(partnerProducts)
            } catch (error) {
                console.error('Error fetching partner vendor products:', error)
            } finally {
                setLoading(false)
            }
        }
        fetchPartnerProducts()
    }, [])

    const vendors = Array.from(
        new Map(
            products
                .filter((p) => p.user)
                .map((p) => [p.user.id, p.user])
        ).values()
    )

    const categories = Array.from(
        new Map(
            products
                .filter((p) => p.category)
                .map((p) => [p.category.id, p.category])
        ).values()
    )

    const filteredProducts = products
        .filter((product) => {
            const matchesVendor = selectedVendor === 'all' || String(product.user?.id) === String(selectedVendor)
            const matchesCategory = selectedCategory === 'all' || String(product.category?.id) === String(selectedCategory)
            const term = searchTerm.toLowerCase()
            const matchesSearch =
                term === '' ||
                product.name?.toLowerCase().includes(term) ||
                product.brand?.toLowerCase().includes(term) ||
                product.category?.name?.toLowerCase().includes(term) ||
                product.user?.name?.toLowerCase().includes(term)
            return matchesVendor && matchesCategory && matchesSearch
        })
        .sort((a, b) => {
            if (sortBy === 'price_asc') return getEffectivePrice(a) - getEffectivePrice(b)
            if (sortBy === 'price_desc') return getEffectivePrice(b) - getEffectivePrice(a)
            if (sortBy === 'discount') {
                const discA = a.discount && parseFloat(a.discount) > 0 ? (parseFloat(a.price) - parseFloat(a.discount)) / parseFloat(a.price) : 0
                const discB = b.discount && parseFloat(b.discount) > 0 ? (parseFloat(b.price) - parseFloat(b.discount)) / parseFloat(b.price) : 0
                return discB - discA
            }
            return new Date(b.created_at || 0) - new Date(a.created_at || 0)
        })

    const hasFilters = Boolean(searchTerm || selectedVendor !== 'all' || selectedCategory !== 'all' || sortBy !== 'latest')
    const resetFilters = () => {
        setSearchTerm('')
        setSelectedVendor('all')
        setSelectedCategory('all')
        setSortBy('latest')
    }

    return (
        <PageTransition>
            <div className="partner-vendors-page">
                <div className="container">
                    <div className="partner-hero">
                        <div className="partner-hero-text">
                            <span className="partner-pill"><FaStore /> Extra Marketplace Section</span>
                            <h1>Partner Vendors</h1>
                            <p>
                                Discover exclusive products listed directly by our verified VIP Partner Vendors.
                            </p>
                        </div>
                        <div className="partner-hero-actions">
                            {user && !user.isAdmin && user.is_vip ? (
                                <Link to="/vendor/dashboard" className="partner-cta-btn">
                                    <FaStore /> Open My Vendor Hub
                                </Link>
                            ) : user && !user.isAdmin && !user.is_vip ? (
                                <button
                                    type="button"
                                    onClick={() => setShowVipModal(true)}
                                    className="partner-cta-btn"
                                >
                                    <FaCrown /> Activate VIP &amp; Sell Here
                                </button>
                            ) : !user ? (
                                <Link to="/login" className="partner-cta-btn">
                                    <FaCrown /> Sign In to Become VIP
                                </Link>
                            ) : null}
                        </div>
                    </div>

                    <div className="partner-filters">
                        <div className="partner-search">
                            <FaSearch />
                            <input
                                type="text"
                                placeholder="Search products, brands, or vendor names..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <select
                            className="partner-vendor-select"
                            value={selectedVendor}
                            onChange={(e) => setSelectedVendor(e.target.value)}
                        >
                            <option value="all">All Partner Vendors ({vendors.length})</option>
                            {vendors.map((v) => (
                                <option key={v.id} value={v.id}>{v.name}</option>
                            ))}
                        </select>
                        <select
                            className="partner-vendor-select"
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                        >
                            <option value="all">All Categories ({categories.length})</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                        </select>
                        <select
                            className="partner-vendor-select"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                        >
                            <option value="latest">Sort: Latest</option>
                            <option value="price_asc">Price: Low to High</option>
                            <option value="price_desc">Price: High to Low</option>
                            <option value="discount">Biggest Discounts</option>
                        </select>
                        {hasFilters && (
                            <button type="button" className="partner-reset-btn" onClick={resetFilters}>
                                <FaTimes /> Clear
                            </button>
                        )}
                    </div>

                    {loading ? (
                        <SlideProductLoading />
                    ) : filteredProducts.length === 0 ? (
                        <div className="partner-empty">
                            <FaStore size={50} />
                            <h3>No Partner Vendor products yet</h3>
                            <p>VIP members can list their products here from their Vendor Hub.</p>
                        </div>
                    ) : (
                        <div className="products">
                            {filteredProducts.map((item) => (
                                <Product item={item} key={item.id} />
                            ))}
                        </div>
                    )}
                </div>

                {showVipModal && (
                    <VipModal onClose={() => setShowVipModal(false)} />
                )}
            </div>
        </PageTransition>
    )
}
