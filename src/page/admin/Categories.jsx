import { useState, useEffect, useContext } from "react"
import { AuthContext } from "../../components/context/AuthContext"
import api from "../../utils/api"
import { getImageUrl } from "../../utils/api"
import toast from "react-hot-toast"
import { FaTrash, FaPlus, FaEdit, FaTags } from "react-icons/fa"
import './Categories.css'

export default function Categories() {
    const { user } = useContext(AuthContext)
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)
    const [showAddForm, setShowAddForm] = useState(false)
    const [editingCategory, setEditingCategory] = useState(null)
    
    // Form state
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        image: null
    })

    useEffect(() => {
        if (!user || !user.isAdmin) {
            return
        }
        fetchCategories()
    }, [user])

    const fetchCategories = async () => {
        try {
            const res = await api.get('/category/index')
            setCategories(res.data || [])
        } catch (error) {
            console.error('Error fetching categories:', error)
            toast.error('Failed to fetch categories')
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
                await api.post(`/admin/update/${editingCategory.id}`, data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                })
                toast.success('Category updated successfully')
                setEditingCategory(null)
            } else {
                await api.post('/admin/store', data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                })
                toast.success('Category added successfully')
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
        if (!window.confirm('Are you sure you want to delete this category? This will also delete all products in this category.')) {
            return
        }

        try {
            await api.delete(`/admin/destroy/${categoryId}`)
            toast.success('Category deleted successfully')
            fetchCategories()
        } catch (error) {
            toast.error('Failed to delete category')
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

    if (!user || !user.isAdmin) {
        return (
            <div className="admin-access-denied">
                <div className="access-denied-content">
                    <FaTags size={60} />
                    <h2>Access Denied</h2>
                    <p>Admin privileges required to access this page.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="categories-page">
            <div className="container">
                <div className="categories-header">
                    <div className="header-content">
                        <h1>Category Management</h1>
                        <p className="subtitle">Create and manage product categories</p>
                    </div>
                    <button 
                        className="add-category-btn"
                        onClick={() => setShowAddForm(!showAddForm)}
                    >
                        <FaPlus /> {showAddForm ? 'Cancel' : 'Add Category'}
                    </button>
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
                                />
                            </div>

                            <div className="form-group">
                                <label>Description</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    rows="4"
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
                    <h2>Existing Categories</h2>
                    {loading ? (
                        <p>Loading...</p>
                    ) : categories.length === 0 ? (
                        <p>No categories found</p>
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
                                        <h3>
                                            {category.name}
                                            {category.user && !category.user.isAdmin && (
                                                <span style={{
                                                    marginLeft: '8px',
                                                    fontSize: '11px',
                                                    padding: '2px 8px',
                                                    borderRadius: '10px',
                                                    background: '#fff3e0',
                                                    color: '#e17501',
                                                    fontWeight: 600
                                                }}>
                                                    Partner: {category.user.name}
                                                </span>
                                            )}
                                        </h3>
                                        <p className="category-description">
                                            {category.description || 'No description'}
                                        </p>
                                        <p className="products-count">
                                            {category.products_count || 0} products
                                        </p>
                                        <div className="category-actions">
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