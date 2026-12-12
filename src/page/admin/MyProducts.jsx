import { useState, useEffect, useContext } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { AuthContext } from "../../components/context/AuthContext"
import api from "../../utils/api"
import { getImageUrl } from "../../utils/api"
import toast from "react-hot-toast"
import { FaTrash, FaPlus, FaEdit, FaCrown, FaArrowLeft, FaShoppingCart, FaTags } from "react-icons/fa"
import VipModal from "../../components/header/VipModal"
import ProductImageField, { appendImageFields, emptyImageFields, imageFieldsError, imageFieldsFromProduct } from "../../components/ProductImageField"
import './MyProducts.css'

export default function MyProducts() {
    const { user } = useContext(AuthContext)
    const [searchParams] = useSearchParams()
    const [products, setProducts] = useState([])
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)
    const [showAddForm, setShowAddForm] = useState(false)
    const [editingProduct, setEditingProduct] = useState(null)
    const [showStockEdit, setShowStockEdit] = useState(null)
    const [showVipModal, setShowVipModal] = useState(false)
    
    // Form state
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        category_id: '',
        stock_quantity: '',
        brand: '',
        price: '',
        discount: '',
        ...emptyImageFields()
    })

    const isAuthorized = Boolean(user && (user.is_vip || user.isAdmin))

    useEffect(() => {
        const preselectedCategoryId = searchParams.get('category_id')
        if (preselectedCategoryId) {
            setFormData(prev => ({ ...prev, category_id: preselectedCategoryId }))
            setShowAddForm(true)
        }
    }, [searchParams])

    useEffect(() => {
        if (!isAuthorized) {
            setLoading(false)
            return
        }
        fetchProducts()
        fetchCategories()
    }, [isAuthorized])

    const fetchProducts = async () => {
        try {
            const res = await api.get('/vendor/products')
            setProducts(res.data.data || res.data || [])
        } catch (error) {
            console.error('Error fetching products:', error)
            toast.error('Failed to fetch products')
        } finally {
            setLoading(false)
        }
    }

    const fetchCategories = async () => {
        try {
            const res = await api.get('/vendor/categories/names')
            let categoriesData = []
            if (res.data && res.data.data) {
                categoriesData = res.data.data
            } else if (Array.isArray(res.data)) {
                categoriesData = res.data
            }
            setCategories(categoriesData)
        } catch (error) {
            console.error('Error fetching categories:', error)
            toast.error('Failed to fetch categories')
        }
    }

    const handleInputChange = (e) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        const imageError = imageFieldsError(formData)
        if (imageError) {
            toast.error(imageError)
            return
        }
        
        const data = new FormData()
        data.append('name', formData.name)
        data.append('description', formData.description)
        data.append('category_id', formData.category_id)
        data.append('stock_quantity', formData.stock_quantity)
        data.append('brand', formData.brand)
        data.append('price', formData.price)
        if (formData.discount && parseFloat(formData.discount) > 0) {
            data.append('discount', formData.discount)
        }
        appendImageFields(data, formData)

        try {
            await api.post('/vendor/products', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })
            toast.success('Product added successfully')
            setShowAddForm(false)
            setFormData({
                name: '',
                description: '',
                category_id: '',
                stock_quantity: '',
                brand: '',
                price: '',
                discount: '',
                ...emptyImageFields()
            })
            fetchProducts()
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add product')
        }
    }

    const handleDelete = async (productId) => {
        if (!window.confirm('Are you sure you want to delete this product?')) {
            return
        }

        try {
            await api.delete(`/vendor/products/${productId}`)
            toast.success('Product deleted successfully')
            fetchProducts()
        } catch (error) {
            toast.error('Failed to delete product')
        }
    }

    const handleEdit = (product) => {
        setEditingProduct(product)
        setFormData({
            name: product.name,
            description: product.description,
            category_id: product.category_id,
            stock_quantity: product.stock_quantity,
            brand: product.brand,
            price: product.price,
            discount: product.discount && parseFloat(product.discount) > 0 ? product.discount : '',
            ...imageFieldsFromProduct(product)
        })
        setShowAddForm(true)
    }

    const handleUpdate = async (e) => {
        e.preventDefault()
        const imageError = imageFieldsError(formData)
        if (imageError) {
            toast.error(imageError)
            return
        }
        
        const data = new FormData()
        data.append('name', formData.name)
        data.append('description', formData.description)
        data.append('category_id', formData.category_id)
        data.append('stock_quantity', formData.stock_quantity)
        data.append('brand', formData.brand)
        data.append('price', formData.price)
        data.append('discount', formData.discount && parseFloat(formData.discount) > 0 ? formData.discount : 0)
        appendImageFields(data, formData)
        data.append('_method', 'PUT')

        try {
            await api.post(`/vendor/products/${editingProduct.id}`, data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            })
            toast.success('Product updated successfully')
            setShowAddForm(false)
            setEditingProduct(null)
            setFormData({
                name: '',
                description: '',
                category_id: '',
                stock_quantity: '',
                brand: '',
                price: '',
                discount: '',
                ...emptyImageFields()
            })
            fetchProducts()
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update product')
        }
    }

    const handleStockUpdate = async (productId, newStock) => {
        try {
            await api.patch(`/vendor/products/${productId}/update-stock`, {
                stock_quantity: newStock
            })
            toast.success('Stock updated successfully')
            fetchProducts()
            setShowStockEdit(null)
        } catch (error) {
            toast.error('Failed to update stock')
        }
    }

    const handleCancel = () => {
        setShowAddForm(false)
        setEditingProduct(null)
        setFormData({
            name: '',
            description: '',
            category_id: '',
            stock_quantity: '',
            brand: '',
            price: '',
            discount: '',
            ...emptyImageFields()
        })
    }

    if (!user) {
        return <div className="admin-access-denied">Please login to manage products.</div>
    }

    if (!isAuthorized) {
        return (
            <div className="admin-access-denied">
                <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                    <FaCrown size={52} color="#ff8500" />
                    <h2 style={{ margin: '12px 0 8px' }}>VIP Subscription Required</h2>
                    <p style={{ marginBottom: '16px', color: '#7b7b7b' }}>
                        Activate VIP to add and manage your own products in the Partner Vendors section.
                    </p>
                    <button
                        type="button"
                        onClick={() => setShowVipModal(true)}
                        className="add-product-btn"
                        style={{ margin: '0 auto' }}
                    >
                        <FaCrown /> Activate VIP Subscription ($99)
                    </button>
                </div>
                {showVipModal && <VipModal onClose={() => setShowVipModal(false)} />}
            </div>
        )
    }

    return (
        <div className="my-products">
            <div className="container">
                <div className="my-products-header">
                    <div className="header-content">
                        {!user.isAdmin && (
                            <Link
                                to="/vendor/dashboard"
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    fontSize: '13px',
                                    color: '#ff8500',
                                    fontWeight: 600,
                                    marginBottom: '6px'
                                }}
                            >
                                <FaArrowLeft /> Back to Vendor Hub
                            </Link>
                        )}
                        <h1>My Products</h1>
                        <p className="subtitle">Manage products you sell in the store &amp; Partner Vendors</p>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <Link
                            to="/vendor/categories"
                            className="add-product-btn"
                            style={{ background: '#4a5568' }}
                        >
                            <FaTags /> My Categories
                        </Link>
                        <Link
                            to="/vendor/orders"
                            className="add-product-btn"
                            style={{ background: '#253237' }}
                        >
                            <FaShoppingCart /> My Product Orders
                        </Link>
                        <button 
                            className="add-product-btn"
                            onClick={() => setShowAddForm(!showAddForm)}
                        >
                            <FaPlus /> {showAddForm ? 'Cancel' : 'Add Product'}
                        </button>
                    </div>
                </div>

                {showAddForm && (
                    <div className="add-product-form">
                        <h2>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
                        <form onSubmit={editingProduct ? handleUpdate : handleSubmit}>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Product Name</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Brand</label>
                                    <input
                                        type="text"
                                        name="brand"
                                        value={formData.brand}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span>Category</span>
                                        <Link to="/vendor/categories" style={{ fontSize: '12px', color: '#ff8500', fontWeight: 600 }}>
                                            + Manage / Add Category
                                        </Link>
                                    </label>
                                    <select
                                        name="category_id"
                                        value={formData.category_id}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        <option value="">Select Category</option>
                                        {categories.length > 0 ? (
                                            categories.map(cat => (
                                                <option key={cat.id} value={cat.id}>
                                                    {cat.name}{cat.user_id === user.id ? ' (My Category)' : ''}
                                                </option>
                                            ))
                                        ) : (
                                            <option value="" disabled>Loading categories...</option>
                                        )}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Stock Quantity</label>
                                    <input
                                        type="number"
                                        name="stock_quantity"
                                        value={formData.stock_quantity}
                                        onChange={handleInputChange}
                                        required
                                        min="0"
                                        onInput={(e) => {
                                            if (e.target.value < 0) e.target.value = 0
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Price ($)</label>
                                    <input
                                        type="number"
                                        name="price"
                                        value={formData.price}
                                        onChange={handleInputChange}
                                        required
                                        min="0"
                                        step="0.01"
                                        onInput={(e) => {
                                            if (e.target.value < 0) e.target.value = 0
                                        }}
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Discount Price ($)</label>
                                    <input
                                        type="number"
                                        name="discount"
                                        value={formData.discount}
                                        onChange={handleInputChange}
                                        min="0"
                                        step="0.01"
                                        onInput={(e) => {
                                            if (e.target.value < 0) e.target.value = 0
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    required
                                    rows="4"
                                />
                            </div>

                            <ProductImageField
                                fields={formData}
                                onChange={(imageFields) => setFormData(prev => ({ ...prev, ...imageFields }))}
                            />

                            <div className="form-actions">
                                <button type="submit" className="submit-btn">
                                    {editingProduct ? 'Update Product' : 'Add Product'}
                                </button>
                                {editingProduct && (
                                    <button type="button" onClick={handleCancel} className="cancel-btn">
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>
                )}

                <div className="products-list">
                    <h2>My Products</h2>
                    {loading ? (
                        <p>Loading...</p>
                    ) : products.length === 0 ? (
                        <p>No products found</p>
                    ) : (
                        <div className="products-grid">
                            {products.map(product => (
                                <div key={product.id} className="product-card">
                                    <div className="product-image">
                                        <img 
                                            src={getImageUrl(product.image)} 
                                            alt={product.name} 
                                        />
                                        {product.images?.length > 1 && (
                                            <span className="photos-badge">{product.images.length} photos</span>
                                        )}
                                    </div>
                                    <div className="product-info">
                                        <h3>{product.name}</h3>
                                        <p className="product-brand">{product.brand}</p>
                                        <p className="product-price">
                                            ${product.discount && parseFloat(product.discount) > 0 ? product.discount : product.price}
                                            {product.discount && parseFloat(product.discount) > 0 && (
                                                <span className="original-price">${product.price}</span>
                                            )}
                                        </p>
                                        <p className="product-stock">Stock: {product.stock_quantity}</p>
                                        <div className="product-actions">
                                            <button 
                                                className="edit-btn"
                                                onClick={() => handleEdit(product)}
                                            >
                                                <FaEdit /> Edit
                                            </button>
                                            <button 
                                                className="delete-btn"
                                                onClick={() => handleDelete(product.id)}
                                            >
                                                <FaTrash /> Delete
                                            </button>
                                        </div>
                                        <div className="stock-edit-section" style={{ marginTop: '10px' }}>
                                            {showStockEdit === product.id ? (
                                                <div className="stock-edit-form" style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                                                    <input
                                                        type="number"
                                                        defaultValue={product.stock_quantity}
                                                        min="0"
                                                        className="stock-input"
                                                        style={{ width: '80px', padding: '6px', border: '1px solid #d6d6d6', borderRadius: '4px' }}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') {
                                                                handleStockUpdate(product.id, e.target.value)
                                                            } else if (e.key === 'Escape') {
                                                                setShowStockEdit(null)
                                                            }
                                                        }}
                                                    />
                                                    <button
                                                        type="button"
                                                        className="save-stock-btn"
                                                        style={{ padding: '6px 10px', background: '#ff8500', color: '#fff', borderRadius: '4px', cursor: 'pointer' }}
                                                        onClick={(e) => {
                                                            const input = e.target.previousElementSibling
                                                            handleStockUpdate(product.id, input.value)
                                                        }}
                                                    >
                                                        Save
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="cancel-stock-btn"
                                                        style={{ padding: '6px 10px', background: '#eee', borderRadius: '4px', cursor: 'pointer' }}
                                                        onClick={() => setShowStockEdit(null)}
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            ) : (
                                                <button
                                                    type="button"
                                                    className="edit-stock-btn"
                                                    style={{ width: '100%', padding: '7px', background: '#f3f3f3', borderRadius: '4px', cursor: 'pointer', fontWeight: 600 }}
                                                    onClick={() => setShowStockEdit(product.id)}
                                                >
                                                    Edit Stock
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
