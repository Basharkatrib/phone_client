import { useState, useContext } from "react"
import { FaTimes, FaCrown, FaCheckCircle, FaStore, FaBoxOpen, FaClipboardList } from "react-icons/fa"
import { useNavigate } from "react-router-dom"
import api from "../../utils/api"
import toast from "react-hot-toast"
import { AuthContext } from "../context/AuthContext"
import './VipModal.css'

const VIP_PRICE = 99

export default function VipModal({ onClose }) {
    const [loading, setLoading] = useState(false)
    const { user, updateUser } = useContext(AuthContext)
    const navigate = useNavigate()

    const currentBalance = parseFloat(user?.userBalance || 0)
    const hasEnoughBalance = currentBalance >= VIP_PRICE

    const handleSubscribe = async () => {
        setLoading(true)
        try {
            const res = await api.post('/vip/subscribe')
            if (res.data.status === 'success') {
                updateUser(res.data.user)
                toast.success('VIP Subscription activated! Welcome to Partner Vendors.')
                onClose()
                navigate('/vendor/dashboard')
            } else {
                toast.error(res.data.message || 'Activation failed')
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to activate VIP subscription')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="vip-modal-overlay" onClick={onClose}>
            <div className="vip-modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="vip-modal-header">
                    <div className="vip-title-wrap">
                        <span className="vip-crown-icon"><FaCrown /></span>
                        <div>
                            <h2>VIP Partner Subscription</h2>
                            <p>Unlock your own store & sell in Partner Vendors</p>
                        </div>
                    </div>
                    <button className="vip-close-btn" onClick={onClose}>
                        <FaTimes />
                    </button>
                </div>

                <div className="vip-price-banner">
                    <span className="vip-price-amount">${VIP_PRICE}</span>
                    <span className="vip-price-label">One-time activation from wallet balance</span>
                </div>

                <ul className="vip-benefits-list">
                    <li>
                        <FaStore className="benefit-icon" />
                        <span>Dedicated <strong>Vendor Hub</strong> dashboard just for your store</span>
                    </li>
                    <li>
                        <FaBoxOpen className="benefit-icon" />
                        <span>Add, edit, price, discount &amp; manage stock for your own products</span>
                    </li>
                    <li>
                        <FaCheckCircle className="benefit-icon" />
                        <span>Products featured in the <strong>Partner Vendors</strong> marketplace section</span>
                    </li>
                    <li>
                        <FaClipboardList className="benefit-icon" />
                        <span>Dedicated <strong>My Product Orders</strong> page to track customer purchases</span>
                    </li>
                </ul>

                <div className="vip-balance-info">
                    <span>Your Wallet Balance:</span>
                    <strong className={hasEnoughBalance ? 'ok' : 'low'}>
                        ${currentBalance.toFixed(2)}
                    </strong>
                </div>

                {!hasEnoughBalance && (
                    <p className="vip-insufficient-msg">
                        Insufficient balance. Please deposit at least ${(VIP_PRICE - currentBalance).toFixed(2)} first.
                    </p>
                )}

                <button
                    type="button"
                    className="vip-subscribe-btn"
                    onClick={handleSubscribe}
                    disabled={loading || !hasEnoughBalance}
                >
                    <FaCrown />
                    {loading ? 'Activating VIP...' : `Activate VIP Subscription ($${VIP_PRICE})`}
                </button>
            </div>
        </div>
    )
}
