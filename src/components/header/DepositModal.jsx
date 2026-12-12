import { useState, useContext } from "react"
import { FaTimes } from "react-icons/fa"
import api from "../../utils/api"
import toast from "react-hot-toast"
import { AuthContext } from "../context/AuthContext"
import './DepositModal.css'

export default function DepositModal({ onClose }) {
    const [amount, setAmount] = useState('')
    const [loading, setLoading] = useState(false)
    const { updateUser } = useContext(AuthContext)

    const handleDeposit = async (e) => {
        e.preventDefault()
        
        if (!amount || amount <= 0) {
            toast.error('Please enter a valid amount')
            return
        }

        setLoading(true)
        try {
            const res = await api.post('/deposit', { amount: parseFloat(amount) })
            if (res.data.status) {
                toast.success(`Successfully deposited $${amount}`)
                // Update user balance in context
                updateUser({ userBalance: res.data.new_balance })
                onClose()
            } else {
                toast.error(res.data.message || 'Deposit failed')
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Deposit failed')
        } finally {
            setLoading(false)
        }
    }

    const quickAmounts = [100, 500, 1000, 5000]

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Deposit Funds</h2>
                    <button className="close-btn" onClick={onClose}>
                        <FaTimes />
                    </button>
                </div>
                
                <form onSubmit={handleDeposit} className="deposit-form">
                    <div className="form-group">
                        <label>Amount ($)</label>
                        <input
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="Enter amount"
                            min="1"
                            step="0.01"
                            required
                        />
                    </div>

                    <div className="quick-amounts">
                        <p>Quick amounts:</p>
                        <div className="quick-amount-buttons">
                            {quickAmounts.map((quickAmount) => (
                                <button
                                    key={quickAmount}
                                    type="button"
                                    onClick={() => setAmount(quickAmount)}
                                    className="quick-amount-btn"
                                >
                                    ${quickAmount}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button type="submit" className="deposit-submit-btn" disabled={loading}>
                        {loading ? 'Processing...' : 'Deposit'}
                    </button>
                </form>
            </div>
        </div>
    )
}
