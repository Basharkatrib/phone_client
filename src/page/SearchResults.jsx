import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { FaSearch, FaTimes, FaBoxOpen } from "react-icons/fa";
import PageTransition from "../components/PageTransition";
import SlideProductLoading from "../components/slideProducts/SlideProductLoading";
import Product from "../components/slideProducts/Product";
import api from "../utils/api";
import "./home/CategoryPage/categorypage.css";

const getEffectivePrice = (product) => {
    const p = parseFloat(product.price || 0);
    const d = parseFloat(product.discount || 0);
    return d > 0 && d < p ? d : p;
};

function SearchResults() {
    const location = useLocation();
    const [allProducts, setAllProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const [query, setQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("");
    const [selectedBrand, setSelectedBrand] = useState("");
    const [vendorType, setVendorType] = useState("all");
    const [minPrice, setMinPrice] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [sortBy, setSortBy] = useState("latest");

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        setQuery(params.get("query") || params.get("name") || "");
        setSelectedCategory(params.get("category") || "");
        setSelectedBrand(params.get("brand") || "");
        setVendorType(params.get("vendorType") || "all");
        setMinPrice(params.get("minPrice") || "");
        setMaxPrice(params.get("maxPrice") || "");
        setSortBy(params.get("sort") || "latest");
    }, [location.search]);

    useEffect(() => {
        const fetchAll = async () => {
            try {
                setLoading(true);
                const res = await api.get("/products");
                setAllProducts(Array.isArray(res.data) ? res.data : []);
            } catch (error) {
                console.error("Search Error :", error);
            } finally {
                setLoading(false);
            }
        };
        fetchAll();
    }, []);

    const categories = useMemo(() => {
        const set = new Set();
        allProducts.forEach((p) => {
            if (p.category?.name) set.add(p.category.name);
        });
        return Array.from(set).sort();
    }, [allProducts]);

    const brands = useMemo(() => {
        const set = new Set();
        allProducts.forEach((p) => {
            if (p.brand) set.add(p.brand);
        });
        return Array.from(set).sort();
    }, [allProducts]);

    const filteredResults = useMemo(() => {
        const q = query.trim().toLowerCase();
        const b = selectedBrand.trim().toLowerCase();

        const filtered = allProducts.filter((product) => {
            const matchesQuery =
                q === "" ||
                product.name?.toLowerCase().includes(q) ||
                product.description?.toLowerCase().includes(q) ||
                product.brand?.toLowerCase().includes(q) ||
                product.category?.name?.toLowerCase().includes(q) ||
                product.user?.name?.toLowerCase().includes(q);

            const matchesCategory =
                selectedCategory === "" ||
                product.category?.name?.toLowerCase() === selectedCategory.toLowerCase();

            const matchesBrand =
                b === "" || product.brand?.toLowerCase().includes(b);

            const isPartner = Boolean(product.user && !product.user.isAdmin);
            const matchesVendorType =
                vendorType === "all" ||
                (vendorType === "partner" && isPartner) ||
                (vendorType === "store" && !isPartner);

            const price = getEffectivePrice(product);
            const min = minPrice !== "" ? parseFloat(minPrice) : 0;
            const max = maxPrice !== "" ? parseFloat(maxPrice) : Infinity;
            const matchesPrice = price >= min && price <= max;

            return matchesQuery && matchesCategory && matchesBrand && matchesVendorType && matchesPrice;
        });

        return [...filtered].sort((a, bItem) => {
            if (sortBy === "price_asc") return getEffectivePrice(a) - getEffectivePrice(bItem);
            if (sortBy === "price_desc") return getEffectivePrice(bItem) - getEffectivePrice(a);
            if (sortBy === "discount") {
                const discA = a.discount && parseFloat(a.discount) > 0 ? (parseFloat(a.price) - parseFloat(a.discount)) / parseFloat(a.price) : 0;
                const discB = bItem.discount && parseFloat(bItem.discount) > 0 ? (parseFloat(bItem.price) - parseFloat(bItem.discount)) / parseFloat(bItem.price) : 0;
                return discB - discA;
            }
            return new Date(bItem.created_at || 0) - new Date(a.created_at || 0);
        });
    }, [allProducts, query, selectedCategory, selectedBrand, vendorType, minPrice, maxPrice, sortBy]);

    const clearAll = () => {
        setQuery("");
        setSelectedCategory("");
        setSelectedBrand("");
        setVendorType("all");
        setMinPrice("");
        setMaxPrice("");
        setSortBy("latest");
    };

    const hasAnyFilter = Boolean(
        query || selectedCategory || selectedBrand || vendorType !== "all" || minPrice || maxPrice || sortBy !== "latest"
    );

    return (
        <PageTransition key={location.search}>
            <div className="category_products">
                <div className="container">
                    <div className="catalog_header">
                        <div>
                            <h2>{query ? `Search: "${query}"` : "Explore All Products"}</h2>
                            <p>Filter by category, brand, price range, or seller type to find exactly what you need.</p>
                        </div>
                        <span className="catalog_count_badge">{filteredResults.length} Products</span>
                    </div>

                    <div className="catalog_toolbar">
                        <div className="catalog_toolbar_grid">
                            <div className="toolbar_input_wrap">
                                <FaSearch />
                                <input
                                    type="text"
                                    placeholder="Search name, brand, seller..."
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                />
                            </div>

                            <select
                                className="toolbar_select"
                                value={selectedCategory}
                                onChange={(e) => setSelectedCategory(e.target.value)}
                            >
                                <option value="">All Categories</option>
                                {categories.map((cat) => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>

                            <select
                                className="toolbar_select"
                                value={selectedBrand}
                                onChange={(e) => setSelectedBrand(e.target.value)}
                            >
                                <option value="">All Brands</option>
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

                        {hasAnyFilter && (
                            <div className="active_filter_chips">
                                {query && (
                                    <button type="button" className="filter_chip" onClick={() => setQuery("")}>
                                        Query: {query} <FaTimes />
                                    </button>
                                )}
                                {selectedCategory && (
                                    <button type="button" className="filter_chip" onClick={() => setSelectedCategory("")}>
                                        Category: {selectedCategory} <FaTimes />
                                    </button>
                                )}
                                {selectedBrand && (
                                    <button type="button" className="filter_chip" onClick={() => setSelectedBrand("")}>
                                        Brand: {selectedBrand} <FaTimes />
                                    </button>
                                )}
                                {vendorType !== "all" && (
                                    <button type="button" className="filter_chip" onClick={() => setVendorType("all")}>
                                        Seller: {vendorType === "partner" ? "Partner Vendors" : "Official Store"} <FaTimes />
                                    </button>
                                )}
                                {(minPrice || maxPrice) && (
                                    <button
                                        type="button"
                                        className="filter_chip"
                                        onClick={() => {
                                            setMinPrice("");
                                            setMaxPrice("");
                                        }}
                                    >
                                        Price: ${minPrice || 0} - ${maxPrice || "∞"} <FaTimes />
                                    </button>
                                )}
                                <button type="button" className="reset_all_btn" onClick={clearAll}>
                                    <FaTimes /> Reset Filters
                                </button>
                            </div>
                        )}
                    </div>

                    {loading ? (
                        <SlideProductLoading key={location.search} />
                    ) : filteredResults.length > 0 ? (
                        <div className="products">
                            {filteredResults.map((item) => (
                                <Product item={item} key={item.id} />
                            ))}
                        </div>
                    ) : (
                        <div className="catalog_empty_state">
                            <FaBoxOpen size={52} />
                            <h3>No matching products found</h3>
                            <p>Try adjusting your search keywords or clearing some active filters.</p>
                            <button type="button" className="btn" onClick={clearAll}>
                                Reset All Filters
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </PageTransition>
    );
}

export default SearchResults;
