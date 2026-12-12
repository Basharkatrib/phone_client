import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { AuthContext } from '../../components/context/AuthContext'
import { useContext } from 'react'
import toast from 'react-hot-toast'
import api from '../../utils/api'
import './auth.css'

function Login() {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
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
            const response = await api.post('/login', formData)

            if (response.data.status === 'success') {
                login(response.data.user, response.data.token)
                toast.success('Logged in successfully')
                navigate('/')
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'login failed')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="auth-container">
            <div className="auth-box">
                <h2>Login</h2>
                <form onSubmit={handleSubmit}>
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
                    <button type="submit" disabled={loading}>
                        {loading ? 'Logging in...' : 'login'}
                    </button>
                </form>
                <p className="auth-link">
                    Don't have an account? <Link to="/register">Create a new account</Link>
                </p>
            </div>
        </div>
    )
}

export default Login
