import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { AuthContext } from '../../components/context/AuthContext'
import { useContext } from 'react'
import toast from 'react-hot-toast'
import api from '../../utils/api'
import './auth.css'

function Register() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        password_confirmation: ''
    })
    const [loading, setLoading] = useState(false)
    const { login } = useContext(AuthContext)
    const navigate = useNavigate()

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)

        try {
            const response = await api.post('/register', formData)

            if (response.data.status === 'success') {
                toast.success('Account created successfully')
                navigate('/login')
            }
        } catch (error) {
            console.error('Register error:', error)
            toast.error(error.response?.data?.message || 'Account creation failed.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="auth-container">
            <div className="auth-box">
                <h2>Create a new account</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Name</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            placeholder="enter your name"
                        />
                    </div>
                    <div className="form-group">
                        <label>Email</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            placeholder="enter your email"
                        />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            placeholder="enter your password"
                        />
                    </div>
                    <div className="form-group">
                        <label>Confirm password</label>
                        <input
                            type="password"
                            name="password_confirmation"
                            value={formData.password_confirmation}
                            onChange={handleChange}
                            required
                            placeholder="re-enter the password"
                        />
                    </div>
                    <button type="submit" disabled={loading}>
                        {loading ? 'creating account...' : 'create an account'}
                    </button>
                </form>
                <p className="auth-link">
                    Do you already have an account?<Link to="/login">login</Link>
                </p>
            </div>
        </div>
    )
}

export default Register
