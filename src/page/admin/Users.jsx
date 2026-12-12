import { useState, useEffect, useContext } from "react"
import { AuthContext } from "../../components/context/AuthContext"
import api from "../../utils/api"
import toast from "react-hot-toast"
import { FaTrash, FaEdit, FaUserShield, FaSearch, FaUser } from "react-icons/fa"
import './Users.css'

export default function Users() {
    const { user } = useContext(AuthContext)
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [editingUser, setEditingUser] = useState(null)
    
    // Form state
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        isAdmin: false,
        is_vip: false,
        userBalance: 0
    })

    useEffect(() => {
        if (!user || !user.isAdmin) {
            return
        }
        fetchUsers()
    }, [user])

    const fetchUsers = async () => {
        try {
            const res = await api.get('/admin/index')
            setUsers(res.data.data || res.data || [])
        } catch (error) {
            console.error('Error fetching users:', error)
            toast.error('Failed to fetch users')
        } finally {
            setLoading(false)
        }
    }

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target
        setFormData(prev => ({ 
            ...prev, 
            [name]: type === 'checkbox' ? checked : value 
        }))
    }

    const handleEdit = (userToEdit) => {
        setEditingUser(userToEdit)
        setFormData({
            name: userToEdit.name,
            email: userToEdit.email,
            isAdmin: Boolean(userToEdit.isAdmin),
            is_vip: Boolean(userToEdit.is_vip),
            userBalance: userToEdit.userBalance || 0
        })
    }

    const handleUpdate = async () => {
        try {
            await api.put(`/admin/users/${editingUser.id}`, {
                name: formData.name,
                email: formData.email,
                isAdmin: formData.isAdmin,
                is_vip: formData.is_vip,
                userBalance: parseFloat(formData.userBalance) || 0
            })
            toast.success('User information updated successfully')
            setEditingUser(null)
            setFormData({
                name: '',
                email: '',
                isAdmin: false,
                is_vip: false,
                userBalance: 0
            })
            fetchUsers()
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update user')
        }
    }

    const handleDelete = async (userId) => {
        if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
            return
        }

        try {
            await api.delete(`/admin/users/${userId}`)
            toast.success('User deleted successfully')
            fetchUsers()
        } catch (error) {
            toast.error('Failed to delete user')
        }
    }

    const handleCancel = () => {
        setEditingUser(null)
        setFormData({
            name: '',
            email: '',
            isAdmin: false,
            is_vip: false,
            userBalance: 0
        })
    }

    const filteredUsers = users.filter(user => 
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    )

    if (!user || !user.isAdmin) {
        return (
            <div className="admin-access-denied">
                <div className="access-denied-content">
                    <FaUserShield size={60} />
                    <h2>Access Denied</h2>
                    <p>Admin privileges required to access this page.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="users-page">
            <div className="container">
                <div className="users-header">
                    <div className="header-content">
                        <h1>User Management</h1>
                        <p className="subtitle">View and manage user accounts</p>
                    </div>
                    <div className="search-section">
                        <FaSearch />
                        <input 
                            type="text"
                            placeholder="Search users..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="search-input"
                        />
                    </div>
                </div>

                {editingUser && (
                    <div className="edit-user-form">
                        <h2>Edit User: {editingUser.name}</h2>
                        <div className="form-grid">
                            <div className="form-group">
                                <label>Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                />
                            </div>

                            <div className="form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                />
                            </div>

                            <div className="form-group">
                                <label>Balance</label>
                                <input
                                    type="number"
                                    name="userBalance"
                                    value={formData.userBalance}
                                    onChange={handleInputChange}
                                    min="0"
                                    step="0.01"
                                />
                            </div>

                            <div className="form-group checkbox-group">
                                <label>
                                    <input
                                        type="checkbox"
                                        name="isAdmin"
                                        checked={formData.isAdmin}
                                        onChange={handleInputChange}
                                    />
                                    <span>Admin Privileges</span>
                                </label>
                            </div>

                            <div className="form-group checkbox-group">
                                <label>
                                    <input
                                        type="checkbox"
                                        name="is_vip"
                                        checked={formData.is_vip}
                                        onChange={handleInputChange}
                                    />
                                    <span>VIP Partner Subscription</span>
                                </label>
                            </div>
                        </div>

                        <div className="form-actions">
                            <button onClick={handleUpdate} className="save-btn">
                                Save Changes
                            </button>
                            <button onClick={handleCancel} className="cancel-btn">
                                Cancel
                            </button>
                        </div>
                    </div>
                )}

                <div className="users-list">
                    <h2>All Users ({filteredUsers.length})</h2>
                    {loading ? (
                        <p>Loading...</p>
                    ) : filteredUsers.length === 0 ? (
                        <p>No users found</p>
                    ) : (
                        <div className="users-grid">
                            {filteredUsers.map(userItem => (
                                <div key={userItem.id} className="user-card">
                                    <div className="user-avatar">
                                        <FaUser />
                                    </div>
                                    <div className="user-info">
                                        <h3>{userItem.name}</h3>
                                        <p className="user-email">{userItem.email}</p>
                                        <div className="user-meta">
                                            <span className={`role-badge ${userItem.isAdmin ? 'admin' : 'user'}`}>
                                                {userItem.isAdmin ? 'Admin' : 'User'}
                                            </span>
                                            {userItem.is_vip && !userItem.isAdmin && (
                                                <span className="role-badge" style={{ background: '#ff8500', color: '#fff' }}>
                                                    VIP Partner
                                                </span>
                                            )}
                                            <span className="balance-badge">
                                                Balance: ${userItem.userBalance || 0}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="user-actions">
                                        <button 
                                            className="edit-btn"
                                            onClick={() => handleEdit(userItem)}
                                        >
                                            <FaEdit /> Edit
                                        </button>
                                        {userItem.id !== user.id && (
                                            <button 
                                                className="delete-btn"
                                                onClick={() => handleDelete(userItem.id)}
                                            >
                                                <FaTrash /> Delete
                                            </button>
                                        )}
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