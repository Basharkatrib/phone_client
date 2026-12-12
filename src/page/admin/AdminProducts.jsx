import { useState, useEffect, useContext } from "react"
import { AuthContext } from "../../components/context/AuthContext"
import api from "../../utils/api"
import { getImageUrl } from "../../utils/api"
import toast from "react-hot-toast"
import { FaTrash, FaPlus, FaEdit } from "react-icons/fa"
import ProductImageField, { appendImageFields, emptyImageFields, imageFieldsError, imageFieldsFromProduct } from "../../components/ProductImageField"
import './AdminProducts.css'

export default function AdminProducts() {
    const { user } = useContext(AuthContext)
    const [products, setProducts] = useState([])
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)
    const [showAddForm, setShowAddForm] = useState(false)
    const [editingProduct, setEditingProduct] = useState(null)
    const [showStockEdit, setShowStockEdit] = useState(null)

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

    useEffect(() => {
        if (!user || !user.isAdmin) {
            return
        }
        fetchProducts()
        fetchCategories()
    }, [user])

    const fetchProducts = async () => {
        try {
            const res = await api.get('/admin/products')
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
            console.log('=== FETCHING CATEGORIES ===')
            console.log('Fetching categories from /categories/names')
            const res = await api.get('/categories/names')
            console.log('Full API response:', res)
            console.log('Response data:', res.data)
            console.log('Response data.data:', res.data?.data)

            // Handle response structure from getNames endpoint
            let categoriesData = []
            if (res.data && res.data.data) {
                categoriesData = res.data.data
            } else if (Array.isArray(res.data)) {
                categoriesData = res.data
            }

            console.log('=== PROCESSED CATEGORIES ===')
            console.log('Categories array:', categoriesData)
            console.log('Categories length:', categoriesData.length)
            console.log('Categories items:')
            categoriesData.forEach((cat, index) => {
                console.log(`  ${index + 1}. ID: ${cat.id}, Name: ${cat.name}`)
            })

            setCategories(categoriesData)
        } catch (error) {
            console.error('=== CATEGORY FETCH ERROR ===')
            console.error('Error:', error)
            console.error('Error response:', error.response)

            // Set hardcoded categories as fallback for testing
            console.log('Using hardcoded categories as fallback')
            setCategories([
                { id: 1, name: 'Mobile Phones' },
                { id: 2, name: 'Mobile Accessories' },
                { id: 3, name: 'Laptops' },
                { id: 4, name: 'Laptop Accessories' }
            ])
            toast.error('Using default categories - API failed')
        }
    }

    const handleInputChange = (e) => {
        const { name, value } = e.target
        console.log(`Input changed: ${name} = ${value}`)
        if (name === 'category_id') {
            console.log('Category selected:', value)
            console.log('Selected category object:', categories.find(cat => cat.id == value))
        }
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
        data.append('discount', formData.discount || 0)
        appendImageFields(data, formData)

        try {
            const res = await api.post('/admin/products', data, {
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
            await api.delete(`/admin/products/${productId}`)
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
            discount: product.discount || '',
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
        data.append('discount', formData.discount || 0)
        appendImageFields(data, formData)
        data.append('_method', 'PUT')

        try {
            await api.post(`/admin/products/${editingProduct.id}`, data, {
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
            await api.patch(`/admin/products/${productId}/update-stock`, {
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

    if (!user || !user.isAdmin) {
        return <div className="admin-access-denied">Access Denied. Admin only.</div>
    }

    return (
        <div className="admin-products">
            <div className="container">
                <div className="admin-header">
                    <div className="header-content">
                        <h1>Product Management</h1>
                        <p className="subtitle">All products in the system</p>
                    </div>
                    <button
                        className="add-product-btn"
                        onClick={() => setShowAddForm(!showAddForm)}
                    >
                        <FaPlus /> {showAddForm ? 'Cancel' : 'Add Product'}
                    </button>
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
                                    <label>Category</label>
                                    {console.log('Rendering dropdown with categories:', categories)}
                                    <select
                                        name="category_id"
                                        value={formData.category_id}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        <option value="">Select Category</option>
                                        {categories && categories.length > 0 ? (
                                            categories.map(cat => {
                                                console.log('Rendering option:', cat)
                                                return <option key={cat.id} value={cat.id}>{cat.name}</option>
                                            })
                                        ) : (
                                            <option value="" disabled>No categories available</option>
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
                                <button type="button" onClick={handleCancel} className="cancel-btn">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                <div className="products-list">
                    <h2>Existing Products</h2>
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
                                        <p className="product-brand">
                                            {product.brand}
                                            {product.user && (
                                                <span style={{
                                                    marginLeft: '8px',
                                                    fontSize: '11px',
                                                    padding: '2px 8px',
                                                    borderRadius: '10px',
                                                    background: product.user.isAdmin ? '#edf2f7' : '#fff3e0',
                                                    color: product.user.isAdmin ? '#253237' : '#e17501',
                                                    fontWeight: 600
                                                }}>
                                                    {product.user.isAdmin ? 'Admin' : `Partner: ${product.user.name}`}
                                                </span>
                                            )}
                                        </p>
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
                                        <div className="stock-edit-section">
                                            {showStockEdit === product.id ? (
                                                <div className="stock-edit-form">
                                                    <input
                                                        type="number"
                                                        defaultValue={product.stock_quantity}
                                                        min="0"
                                                        className="stock-input"
                                                        ref={(input) => {
                                                            if (input) input.focus()
                                                        }}
                                                        onKeyDown={(e) => {
                                                            if (e.key === 'Enter') {
                                                                handleStockUpdate(product.id, e.target.value)
                                                            } else if (e.key === 'Escape') {
                                                                setShowStockEdit(null)
                                                            }
                                                        }}
                                                    />
                                                    <button
                                                        className="save-stock-btn"
                                                        onClick={(e) => {
                                                            const input = e.target.previousElementSibling
                                                            handleStockUpdate(product.id, input.value)
                                                        }}
                                                    >
                                                        Save
                                                    </button>
                                                    <button
                                                        className="cancel-stock-btn"
                                                        onClick={() => setShowStockEdit(null)}
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            ) : (
                                                <button
                                                    className="edit-stock-btn"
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
