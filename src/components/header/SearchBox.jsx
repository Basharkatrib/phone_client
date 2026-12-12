import { useEffect, useRef, useState } from "react"
import { FaSearch, FaSlidersH, FaTimes } from "react-icons/fa"
import { Link, useLocation, useNavigate } from "react-router-dom"
import api, { getImageUrl } from "../../utils/api"

function SearchBox() {
    const [searchTerm, setSearchTerm] = useState("")
    const [suggestions, setSuggestions] = useState([])
    const [categories, setCategories] = useState([])
    const [showFilters, setShowFilters] = useState(false)
    const [filterCategory, setFilterCategory] = useState("")
    const [filterBrand, setFilterBrand] = useState("")
    const [filterMinPrice, setFilterMinPrice] = useState("")
    const [filterMaxPrice, setFilterMaxPrice] = useState("")
    const [filterSort, setFilterSort] = useState("latest")

    const containerRef = useRef(null)
    const navigate = useNavigate()
    const location = useLocation()

    const hasActiveFilters = Boolean(
        filterCategory || filterBrand || filterMinPrice || filterMaxPrice || (filterSort && filterSort !== "latest")
    )

    useEffect(() => {
        api.get('/category/index')
            .then((res) => {
                if (Array.isArray(res.data)) {
                    setCategories(res.data)
                }
            })
            .catch(() => {})
    }, [])

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setSuggestions([])
                setShowFilters(false)
            }
        }
        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setSuggestions([])
                setShowFilters(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        document.addEventListener("keydown", handleEscape)
        return () => {
            document.removeEventListener("mousedown", handleClickOutside)
            document.removeEventListener("keydown", handleEscape)
        }
    }, [])

    const navigateToSearch = () => {
        const params = new URLSearchParams()
        if (searchTerm.trim()) params.append('query', searchTerm.trim())
        if (filterCategory) params.append('category', filterCategory)
        if (filterBrand.trim()) params.append('brand', filterBrand.trim())
        if (filterMinPrice) params.append('minPrice', filterMinPrice)
        if (filterMaxPrice) params.append('maxPrice', filterMaxPrice)
        if (filterSort && filterSort !== 'latest') params.append('sort', filterSort)

        navigate(`/search${params.toString() ? `?${params.toString()}` : ''}`)
        setSuggestions([])
        setShowFilters(false)
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        navigateToSearch()
    }

    useEffect(() => {
        const fetchSuggestions = async () => {
            if (!searchTerm.trim()) {
                setSuggestions([])
                return
            }
            try {
                const res = await api.get('/products')
                const allProducts = Array.isArray(res.data) ? res.data : []
                const term = searchTerm.trim().toLowerCase()

                const filtered = allProducts.filter((product) =>
                    product.name?.toLowerCase().includes(term) ||
                    product.description?.toLowerCase().includes(term) ||
                    product.brand?.toLowerCase().includes(term) ||
                    product.category?.name?.toLowerCase().includes(term) ||
                    product.user?.name?.toLowerCase().includes(term)
                )

                setSuggestions(filtered.slice(0, 6))
            } catch (error) {
                console.error("Search Error :", error)
                setSuggestions([])
            }
        }

        const debounce = setTimeout(fetchSuggestions, 250)
        return () => clearTimeout(debounce)
    }, [searchTerm])

    const clearFilters = () => {
        setFilterCategory("")
        setFilterBrand("")
        setFilterMinPrice("")
        setFilterMaxPrice("")
        setFilterSort("latest")
    }

    useEffect(() => {
        setSuggestions([])
        setShowFilters(false)
    }, [location])

    return (
        <div className="searchBox_Container" ref={containerRef}>
            <form onSubmit={handleSubmit} className="search_box">
                <input
                    type="text"
                    name="search"
                    id="search"
                    value={searchTerm}
                    placeholder="Search phones, brands, categories, partners..."
                    onChange={(e) => setSearchTerm(e.target.value)}
                    autoComplete="off"
                />
                {searchTerm && (
                    <button
                        type="button"
                        className="clear_search_btn"
                        onClick={() => {
                            setSearchTerm("")
                            setSuggestions([])
                        }}
                        title="Clear search"
                    >
                        <FaTimes />
                    </button>
                )}
                <button
                    type="button"
                    className={`filter_toggle_btn ${hasActiveFilters || showFilters ? 'active' : ''}`}
                    onClick={() => setShowFilters(!showFilters)}
                    title="Filter options"
                >
                    <FaSlidersH />
                    {hasActiveFilters && <span className="filter_dot" />}
                </button>
                <button type="submit" className="search_submit_btn" title="Search">
                    <FaSearch />
                </button>
            </form>

            {suggestions.length > 0 && (
                <ul className="suggestions">
                    {suggestions.map((item) => {
                        const hasDiscount = item.discount && parseFloat(item.discount) > 0
                        const effectivePrice = hasDiscount ? item.discount : item.price
                        return (
                            <li key={item.id}>
                                <Link to={`/products/${item.id}`} className="suggestion_link">
                                    <img src={getImageUrl(item.image)} alt={item.name} />
                                    <div className="suggestion_info">
                                        <span className="suggestion_name">{item.name}</span>
                                        <span className="suggestion_meta">
                                            {item.brand}
                                            {item.category?.name ? ` • ${item.category.name}` : ''}
                                            {item.user && !item.user.isAdmin ? ` • Partner: ${item.user.name}` : ''}
                                        </span>
                                    </div>
                                    <div className="suggestion_price">
                                        <strong>${effectivePrice}</strong>
                                        {hasDiscount && <small>${item.price}</small>}
                                    </div>
                                </Link>
                            </li>
                        )
                    })}
                    <li className="suggestions_footer">
                        <button type="button" onClick={navigateToSearch}>
                            View all results for &ldquo;{searchTerm}&rdquo; →
                        </button>
                    </li>
                </ul>
            )}

            {showFilters && (
                <div className="search_filters">
                    <div className="filters_popover_header">
                        <strong>Refine Search</strong>
                        <button type="button" className="close_popover_btn" onClick={() => setShowFilters(false)}>
                            <FaTimes />
                        </button>
                    </div>
                    <div className="filter_row">
                        <select
                            value={filterCategory}
                            onChange={(e) => setFilterCategory(e.target.value)}
                            className="filter_input"
                        >
                            <option value="">All Categories</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.name}>{cat.name}</option>
                            ))}
                        </select>
                        <input
                            type="text"
                            placeholder="Brand (e.g. Apple, Samsung)"
                            value={filterBrand}
                            onChange={(e) => setFilterBrand(e.target.value)}
                            className="filter_input"
                        />
                    </div>
                    <div className="filter_row">
                        <input
                            type="number"
                            placeholder="Min Price ($)"
                            min="0"
                            value={filterMinPrice}
                            onChange={(e) => setFilterMinPrice(e.target.value)}
                            className="filter_input"
                        />
                        <input
                            type="number"
                            placeholder="Max Price ($)"
                            min="0"
                            value={filterMaxPrice}
                            onChange={(e) => setFilterMaxPrice(e.target.value)}
                            className="filter_input"
                        />
                    </div>
                    <div className="filter_row">
                        <select
                            value={filterSort}
                            onChange={(e) => setFilterSort(e.target.value)}
                            className="filter_input"
                        >
                            <option value="latest">Sort: Latest Arrivals</option>
                            <option value="price_asc">Price: Low to High</option>
                            <option value="price_desc">Price: High to Low</option>
                            <option value="discount">Best Deals / Discounts</option>
                        </select>
                    </div>
                    <div className="filter_actions">
                        <button type="button" onClick={clearFilters} className="clear_filters_btn">
                            <FaTimes /> Clear
                        </button>
                        <button type="button" onClick={navigateToSearch} className="apply_filters_btn">
                            <FaSearch /> Apply Filters
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default SearchBox
