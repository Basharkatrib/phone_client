import { createContext, useContext, useState, useEffect } from "react"

const FavoritesContext = createContext()

export const FavoritesProvider = ({ children }) => {
    const [favorites, setFavorites] = useState(() => {
        const saved = localStorage.getItem('favorites')
        return saved ? JSON.parse(saved) : []
    })

    useEffect(() => {
        localStorage.setItem('favorites', JSON.stringify(favorites))
    }, [favorites])

    const addToFavorites = (product) => {
        setFavorites(prev => {
            if (prev.some(item => item.id === product.id)) {
                return prev
            }
            return [...prev, product]
        })
    }

    const removeFromFavorites = (productId) => {
        setFavorites(prev => prev.filter(item => item.id !== productId))
    }

    const isFavorite = (productId) => {
        return favorites.some(item => item.id === productId)
    }

    const toggleFavorite = (product) => {
        if (isFavorite(product.id)) {
            removeFromFavorites(product.id)
        } else {
            addToFavorites(product)
        }
    }

    return (
        <FavoritesContext.Provider value={{ favorites, addToFavorites, removeFromFavorites, isFavorite, toggleFavorite }}>
            {children}
        </FavoritesContext.Provider>
    )
}

export const useFavorites = () => {
    const context = useContext(FavoritesContext)
    if (!context) {
        throw new Error('useFavorites must be used within a FavoritesProvider')
    }
    return context
}