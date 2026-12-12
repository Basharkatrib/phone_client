import { createContext, useEffect, useState } from "react"
import api from "../../utils/api"

export const AuthContext = createContext()

export default function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [token, setToken] = useState(() => {
        const savedToken = localStorage.getItem('token')
        return savedToken || null
    })
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (token) {
            localStorage.setItem('token', token)
        } else {
            localStorage.removeItem('token')
        }
    }, [token])

    useEffect(() => {
        const savedUser = localStorage.getItem('user')
        if (savedUser) {
            setUser(JSON.parse(savedUser))
        }
        const savedToken = localStorage.getItem('token')
        if (savedToken) {
            api.get('/user')
                .then((res) => {
                    if (res.data && res.data.id) {
                        setUser(res.data)
                        localStorage.setItem('user', JSON.stringify(res.data))
                    }
                })
                .catch(() => {})
                .finally(() => setLoading(false))
        } else {
            setLoading(false)
        }
    }, [])

    const login = (userData, authToken) => {
        setUser(userData)
        setToken(authToken)
        localStorage.setItem('user', JSON.stringify(userData))
    }

    const logout = () => {
        setUser(null)
        setToken(null)
        localStorage.removeItem('token')
        localStorage.removeItem('user')
    }

    const updateUser = (updatedUserData) => {
        setUser(prevUser => {
            const merged = { ...(prevUser || {}), ...updatedUserData }
            localStorage.setItem('user', JSON.stringify(merged))
            return merged
        })
    }

    return (
        <AuthContext.Provider value={{ user, token, login, logout, loading, updateUser }}>
            {children}
        </AuthContext.Provider>
    )
}
