import { useEffect, useMemo, useState } from "react"
import { useParams } from "react-router-dom"
import { FaSearch, FaTimes, FaBoxOpen } from "react-icons/fa"
import Product from "../../../components/slideProducts/Product"
import './categorypage.css'
import SlideProductLoading from "../../../components/slideProducts/SlideProductLoading"
import PageTransition from "../../../components/PageTransition"
import api from "../../../utils/api"

const getEffectivePrice = (product) => {
    const p = parseFloat(product.price || 0)
    const d = parseFloat(product.discount || 0)
    return d > 0 && d < p ? d : p
}

function CategoryPage() {
    const { category } = useParams()

    const [products, setProducts] = useState([])
    const [categoryInfo, setCategoryInfo] = useState(null)
    const [loading, setLoading] = useState(true)

    const [searchTerm, setSearchTerm] = useState("")
    const [selectedBrand, setSelectedBrand] = useState("")
    const [vendorType, setVendorType] = useState("all")
    const [minPrice, setMinPrice] = useState("")
    const [maxPrice, setMaxPrice] = useState("")
    const [sortBy, setSortBy] = useState("latest")

    useEffect(() => {
        setSearchTerm("")
        setSelectedBrand("")
        setVendorType("all")
        setMinPrice("")
        setMaxPrice("")
        setSortBy("latest")
    }, [category])

    useEffect(() => {
        const fetchCategoryProducts = async () => {
            try {
                setLoading(true)
                const [prodRes, catRes] = await Promise.all([
                    api.get('/products'),
                    api.get('/category/index').catch(() => ({ data: [] })),
                ])
                const allProducts = Array.isArray(prodRes.data) ? prodRes.data : []
                const cats = Array.isArray(catRes.data) ? catRes.data : []

                const matchedCategory = cats.find(
                    (c) => c.name?.toLowerCase() === category.toLowerCase()
                )
                setCategoryInfo(matchedCategory || null)

                const filteredProducts = allProducts.filter(
                    (product) => product.category?.name?.toLowerCase() === category.toLowerCase()
                )
                setProducts(filteredProducts)
            } catch (error) {
                console.error(error)
            } finally {
                setLoading(false)
            }
        }
        fetchCategoryProducts()
    }, [category])

    const brands = useMemo(() => {
        const set = new Set()
        products.forEach((p) => {
            if (p.brand) set.add(p.brand)
        })
        return Array.from(set).sort()
    }, [products])

    const filteredProducts = useMemo(() => {
        const q = searchTerm.trim().toLowerCase()
        const filtered = products.filter((product) => {
            const matchesSearch =
                q === "" ||
                product.name?.toLowerCase().includes(q) ||
                product.brand?.toLowerCase().includes(q) ||
                product.user?.name?.toLowerCase().includes(q)

            const matchesBrand =
                selectedBrand === "" ||
                product.brand?.toLowerCase() === selectedBrand.toLowerCase()

            const isPartner = Boolean(product.user && !product.user.isAdmin)
            const matchesVendorType =
                vendorType === "all" ||
                (vendorType === "partner" && isPartner) ||
                (vendorType === "store" && !isPartner)

            const price = getEffectivePrice(product)
            const min = minPrice !== "" ? parseFloat(minPrice) : 0
            const max = maxPrice !== "" ? parseFloat(maxPrice) : Infinity

            return matchesSearch && matchesBrand && matchesVendorType && price >= min && price <= max
        })

        return [...filtered].sort((a, b) => {
            if (sortBy === "price_asc") return getEffectivePrice(a) - getEffectivePrice(b)
            if (sortBy === "price_desc") return getEffectivePrice(b) - getEffectivePrice(a)
            if (sortBy === "discount") {
                const discA = a.discount && parseFloat(a.discount) > 0 ? (parseFloat(a.price) - parseFloat(a.discount)) / parseFloat(a.price) : 0
                const discB = b.discount && parseFloat(b.discount) > 0 ? (parseFloat(b.price) - parseFloat(b.discount)) / parseFloat(b.price) : 0
                return discB - discA
            }
            return new Date(b.created_at || 0) - new Date(a.created_at || 0)
        })
    }, [products, searchTerm, selectedBrand, vendorType, minPrice, maxPrice, sortBy])

    const clearFilters = () => {
        setSearchTerm("")
        setSelectedBrand("")
        setVendorType("all")
        setMinPrice("")
        setMaxPrice("")
        setSortBy("latest")
    }

    const hasFilters = Boolean(searchTerm || selectedBrand || vendorType !== "all" || minPrice || maxPrice || sortBy !== "latest")

    return (
        <PageTransition key={category}>
            <div className="category_products">
                {loading ? (
                    <SlideProductLoading key={category} />
                ) : (
                    <div className="container">
                        <div className="catalog_header">
                            <div>
                                <h2>{category}</h2>
                                <p>
                                    {categoryInfo?.description ||
                                        "Explore our handpicked collection of premium products, crafted to bring quality and style directly to your doorstep."}
                                </p>
                            </div>
                            <span className="catalog_count_badge">{filteredProducts.length} Products</span>
                        </div>

                        <div className="catalog_toolbar">
                            <div className="catalog_toolbar_grid">
                                <div className="toolbar_input_wrap">
                                    <FaSearch />
                                    <input
                                        type="text"
                                        placeholder={`Search in ${category}...`}
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>

                                <select
                                    className="toolbar_select"
                                    value={selectedBrand}
                                    onChange={(e) => setSelectedBrand(e.target.value)}
                                >
                                    <option value="">All Brands ({brands.length})</option>
                                    {brands.map((brand) => (
                                        <option key={brand} value={brand}>{brand}</option>
                                    ))}
                                </select>

                                <select
                                    className="toolbar_select"
                                    value={vendorType}
                                    onChange={(e) => setVendorType(e.target.value)}
                                >
                                    <option value="all">All Sellers</option>
                                    <option value="store">Official Store</option>
                                    <option value="partner">Partner Vendors</option>
                                </select>

                                <div className="price_pair">
                                    <input
                                        type="number"
                                        min="0"
                                        placeholder="Min $"
                                        value={minPrice}
                                        onChange={(e) => setMinPrice(e.target.value)}
                                        className="toolbar_price_input"
                                    />
                                    <input
                                        type="number"
                                        min="0"
                                        placeholder="Max $"
                                        value={maxPrice}
                                        onChange={(e) => setMaxPrice(e.target.value)}
                                        className="toolbar_price_input"
                                    />
                                </div>

                                <select
                                    className="toolbar_select"
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                >
                                    <option value="latest">Sort: Latest</option>
                                    <option value="price_asc">Price: Low to High</option>
                                    <option value="price_desc">Price: High to Low</option>
                                    <option value="discount">Biggest Discounts</option>
                                </select>
                            </div>

                            {hasFilters && (
                                <div className="active_filter_chips">
                                    <button type="button" className="reset_all_btn" onClick={clearFilters}>
                                        <FaTimes /> Reset Filters
                                    </button>
                                </div>
                            )}
                        </div>

                        {filteredProducts.length > 0 ? (
                            <div className="products">
                                {filteredProducts.map((item) => (
                                    <Product item={item} key={item.id} />
                                ))}
                            </div>
                        ) : (
                            <div className="catalog_empty_state">
                                <FaBoxOpen size={52} />
                                <h3>No products found in {category}</h3>
                                <p>Try clearing your filters or check back soon for new listings.</p>
                                {hasFilters && (
                                    <button type="button" className="btn" onClick={clearFilters}>
                                        Reset Filters
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </PageTransition>
    )
}

export default CategoryPage
