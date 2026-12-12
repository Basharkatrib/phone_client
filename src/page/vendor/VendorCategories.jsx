import { useState, useEffect, useContext } from "react"
import { Link } from "react-router-dom"
import { AuthContext } from "../../components/context/AuthContext"
import api, { getImageUrl } from "../../utils/api"
import toast from "react-hot-toast"
import { FaTrash, FaPlus, FaEdit, FaTags, FaCrown, FaArrowLeft, FaBox } from "react-icons/fa"
import VipModal from "../../components/header/VipModal"
import '../admin/Categories.css'

export default function VendorCategories() {
    const { user } = useContext(AuthContext)
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)
    const [showAddForm, setShowAddForm] = useState(false)
    const [editingCategory, setEditingCategory] = useState(null)
    const [showVipModal, setShowVipModal] = useState(false)

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        image: null
    })

    const isAuthorized = Boolean(user && (user.is_vip || user.isAdmin))

    useEffect(() => {
        if (!isAuthorized) {
            setLoading(false)
            return
        }
        fetchCategories()
    }, [isAuthorized])

    const fetchCategories = async () => {
        try {
            const res = await api.get('/vendor/categories')
            setCategories(res.data || [])
        } catch (error) {
            console.error('Error fetching vendor categories:', error)
            toast.error('Failed to fetch your categories')
        } finally {
            setLoading(false)
        }
    }

    const handleInputChange = (e) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
    }

    const handleImageChange = (e) => {
        setFormData(prev => ({ ...prev, image: e.target.files[0] }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        const data = new FormData()
        data.append('name', formData.name)
        data.append('description', formData.description)
        if (formData.image) {
            data.append('image', formData.image)
        }

        try {
            if (editingCategory) {
                data.append('_method', 'PUT')
                await api.post(`/vendor/categories/${editingCategory.id}`, data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                })
                toast.success('Category updated successfully')
                setEditingCategory(null)
            } else {
                await api.post('/vendor/categories', data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                })
                toast.success('Category created successfully')
            }
            setShowAddForm(false)
            setFormData({
                name: '',
                description: '',
                image: null
            })
            fetchCategories()
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to save category')
        }
    }

    const handleEdit = (category) => {
        setEditingCategory(category)
        setFormData({
            name: category.name,
            description: category.description || '',
            image: null
        })
        setShowAddForm(true)
    }

    const handleDelete = async (categoryId) => {
        if (!window.confirm('Are you sure you want to delete this category? All products in this category will also be deleted.')) {
            return
        }

        try {
            await api.delete(`/vendor/categories/${categoryId}`)
            toast.success('Category deleted successfully')
            fetchCategories()
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete category')
        }
    }

    const handleCancel = () => {
        setShowAddForm(false)
        setEditingCategory(null)
        setFormData({
            name: '',
            description: '',
            image: null
        })
    }

    if (!user) {
        return (
            <div className="admin-access-denied">
                <div className="access-denied-content">
                    <FaTags size={60} />
                    <h2>Sign In Required</h2>
                    <p>Please log in to manage your categories.</p>
                    <Link to="/login">Login</Link>
                </div>
            </div>
        )
    }

    if (!isAuthorized) {
        return (
            <div className="admin-access-denied">
                <div className="access-denied-content">
                    <FaCrown size={60} color="#ff8500" />
                    <h2>VIP Subscription Required</h2>
                    <p>Activate your VIP subscription to create your own categories and add products to them.</p>
                    <button
                        type="button"
                        onClick={() => setShowVipModal(true)}
                        className="add-category-btn"
                        style={{ margin: '10px auto 0' }}
                    >
                        <FaCrown /> Activate VIP Subscription ($99)
                    </button>
                </div>
                {showVipModal && <VipModal onClose={() => setShowVipModal(false)} />}
            </div>
        )
    }

    return (
        <div className="categories-page">
            <div className="container">
                <div className="categories-header">
                    <div className="header-content">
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
                        <h1>My Categories</h1>
                        <p className="subtitle">Create your own categories and add products directly to them</p>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <Link
                            to="/vendor/products"
                            className="add-category-btn"
                            style={{ background: '#253237' }}
                        >
                            <FaBox /> My Products
                        </Link>
                        <button
                            className="add-category-btn"
                            onClick={() => {
                                if (showAddForm) {
                                    handleCancel()
                                } else {
                                    setShowAddForm(true)
                                }
                            }}
                        >
                            <FaPlus /> {showAddForm ? 'Cancel' : 'Add Category'}
                        </button>
                    </div>
                </div>

                {showAddForm && (
                    <div className="add-category-form">
                        <h2>{editingCategory ? 'Edit Category' : 'Add New Category'}</h2>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Category Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    required
                                    placeholder="e.g. Smart Watches, Gaming Phones..."
                                />
                            </div>

                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    rows="4"
                                    placeholder="Describe what products belong in this category..."
                                />
                            </div>

                            <div className="form-group">
                                <label>Category Image</label>
                                <input
                                    type="file"
                                    name="image"
                                    onChange={handleImageChange}
                                    accept="image/*"
                                />
                            </div>

                            <div className="form-actions">
                                <button type="submit" className="submit-btn">
                                    {editingCategory ? 'Update Category' : 'Add Category'}
                                </button>
                                <button type="button" onClick={handleCancel} className="cancel-btn">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                <div className="categories-list">
                    <h2>Your Custom Categories ({categories.length})</h2>
                    {loading ? (
                        <p>Loading...</p>
                    ) : categories.length === 0 ? (
                        <p>No custom categories created yet. Click "Add Category" to create your first category.</p>
                    ) : (
                        <div className="categories-grid">
                            {categories.map(category => (
                                <div key={category.id} className="category-card">
                                    <div className="category-image">
                                        {category.image ? (
                                            <img
                                                src={getImageUrl(category.image)}
                                                alt={category.name}
                                            />
                                        ) : (
                                            <div className="no-image">
                                                <FaTags />
                                            </div>
                                        )}
                                    </div>
                                    <div className="category-info">
                                        <h3>{category.name}</h3>
                                        <p className="category-description">
                                            {category.description || 'No description'}
                                        </p>
                                        <p className="products-count">
                                            {category.products_count || 0} products
                                        </p>
                                        <div className="category-actions" style={{ flexWrap: 'wrap' }}>
                                            <Link
                                                to={`/vendor/products?category_id=${category.id}`}
                                                className="edit-btn"
                                                style={{ background: '#ff8500', color: '#fff', textAlign: 'center', justifyContent: 'center' }}
                                            >
                                                <FaPlus /> Add Product
                                            </Link>
                                            <button
                                                className="edit-btn"
                                                onClick={() => handleEdit(category)}
                                            >
                                                <FaEdit /> Edit
                                            </button>
                                            <button
                                                className="delete-btn"
                                                onClick={() => handleDelete(category.id)}
                                            >
                                                <FaTrash /> Delete
                                            </button>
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
