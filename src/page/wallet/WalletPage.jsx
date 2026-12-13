import { useContext, useEffect, useState } from "react"
import { Link } from "react-router-dom"
import {
    FaWallet,
    FaCopy,
    FaCheckCircle,
    FaHourglassHalf,
    FaTimesCircle,
    FaUniversity,
} from "react-icons/fa"
import toast from "react-hot-toast"
import api from "../../utils/api"
import { AuthContext } from "../../components/context/AuthContext"
import PageTransition from "../../components/PageTransition"
import "./wallet.css"

const statusLabel = {
    pending: "Pending Review",
    approved: "Approved",
    rejected: "Rejected",
}

const statusIcon = {
    pending: <FaHourglassHalf />,
    approved: <FaCheckCircle />,
    rejected: <FaTimesCircle />,
}

const quickAmounts = [100, 500, 1000, 5000]

export default function WalletPage() {
    const { user } = useContext(AuthContext)

    const [deposits, setDeposits] = useState([])
    const [shamcash, setShamcash] = useState(null)
    const [amount, setAmount] = useState("")
    const [activeDeposit, setActiveDeposit] = useState(null)
    const [transactionNumber, setTransactionNumber] = useState("")
    const [loading, setLoading] = useState(true)
    const [creating, setCreating] = useState(false)
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
        if (!user) {
            setLoading(false)
            return
        }
        fetchDeposits()
    }, [user])

    const fetchDeposits = async () => {
        try {
            const res = await api.get("/deposits")
            setDeposits(res.data.data || [])
            setShamcash(res.data.shamcash || null)

            // If there is a pending request without a transaction number, set it as the active one
            const awaitingTx = (res.data.data || []).find(
                (d) => d.status === "pending" && !d.transaction_number
            )
            if (awaitingTx) {
                setActiveDeposit(awaitingTx)
            }
        } catch (error) {
            toast.error("Failed to load deposit requests")
        } finally {
            setLoading(false)
        }
    }

    const handleCreate = async (e) => {
        e.preventDefault()
        const value = parseFloat(amount)
        if (!value || value <= 0) {
            toast.error("Please enter a valid amount")
            return
        }

        setCreating(true)
        try {
            const res = await api.post("/deposits", { amount: value })
            const deposit = res.data.data
            setDeposits((prev) => [deposit, ...prev])
            setShamcash(res.data.shamcash || shamcash)
            setActiveDeposit(deposit)
            setAmount("")
            toast.success("Deposit request created. Transfer the amount and submit the transaction number.")
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to create deposit request")
        } finally {
            setCreating(false)
        }
    }

    const handleSubmitTransaction = async (e) => {
        e.preventDefault()
        if (!activeDeposit) return
        if (!transactionNumber.trim()) {
            toast.error("Please enter the transaction number")
            return
        }

        setSubmitting(true)
        try {
            const res = await api.put(`/deposits/${activeDeposit.id}/transaction`, {
                transaction_number: transactionNumber.trim(),
            })
            const updated = res.data.data
            setDeposits((prev) => prev.map((d) => (d.id === updated.id ? updated : d)))
            setActiveDeposit(null)
            setTransactionNumber("")
            toast.success("Transaction number submitted. Awaiting admin approval.")
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to submit transaction number")
        } finally {
            setSubmitting(false)
        }
    }

    const copyToClipboard = (text) => {
        if (!text) return
        navigator.clipboard?.writeText(String(text))
        toast.success("Copied to clipboard")
    }

    if (!user) {
        return (
            <div className="wallet-access-denied">
                <div className="access-denied-content">
                    <FaWallet size={60} />
                    <h2>Sign In Required</h2>
                    <p>Please log in to add funds to your wallet.</p>
                    <Link to="/login">Login</Link>
                </div>
            </div>
        )
    }

    return (
        <PageTransition>
            <div className="wallet-page">
                <div className="container">
                    <div className="wallet-header">
                        <div>
                            <h1>Add Funds</h1>
                            <p className="subtitle">
                                Top up your balance via a Sham Cash transfer reviewed by our team
                            </p>
                        </div>
                        <div className="balance-chip">
                            <FaWallet /> Current Balance: $
                            {Number(user.userBalance || 0).toFixed(2)}
                        </div>
                    </div>

                    {shamcash && (
                        <div className="shamcash-card">
                            <div className="shamcash-title">
                                <FaUniversity /> Sham Cash Payment Details
                            </div>
                            <div className="shamcash-row">
                                <span className="label">Account Number</span>
                                <span className="value">
                                    {shamcash.account_number}
                                    <button
                                        type="button"
                                        className="copy-btn"
                                        onClick={() => copyToClipboard(shamcash.account_number)}
                                    >
                                        <FaCopy />
                                    </button>
                                </span>
                            </div>
                            <div className="shamcash-row">
                                <span className="label">Recipient Name</span>
                                <span className="value">{shamcash.recipient_name}</span>
                            </div>
                            {shamcash.instructions && (
                                <p className="shamcash-instructions">{shamcash.instructions}</p>
                            )}
                        </div>
                    )}

                    <div className="wallet-grid">
                        <div className="wallet-card">
                            <h2>1. Create Deposit Request</h2>
                            <form onSubmit={handleCreate} className="wallet-form">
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
                                    {quickAmounts.map((qa) => (
                                        <button
                                            key={qa}
                                            type="button"
                                            className="quick-amount-btn"
                                            onClick={() => setAmount(qa)}
                                        >
                                            ${qa}
                                        </button>
                                    ))}
                                </div>
                                <button type="submit" className="wallet-submit-btn" disabled={creating}>
                                    {creating ? "Creating..." : "Create Request"}
                                </button>
                            </form>
                        </div>

                        <div className="wallet-card">
                            <h2>2. Submit Transaction Number</h2>
                            {activeDeposit ? (
                                <>
                                    <div className="reference-box">
                                        <span className="label">Reference Code</span>
                                        <span className="value">
                                            {activeDeposit.reference_code}
                                            <button
                                                type="button"
                                                className="copy-btn"
                                                onClick={() => copyToClipboard(activeDeposit.reference_code)}
                                            >
                                                <FaCopy />
                                            </button>
                                        </span>
                                        <span className="hint">
                                            Transfer ${Number(activeDeposit.amount).toFixed(2)} and use this code as
                                            the payment note.
                                        </span>
                                    </div>
                                    <form onSubmit={handleSubmitTransaction} className="wallet-form">
                                        <div className="form-group">
                                            <label>Transaction Number</label>
                                            <input
                                                type="text"
                                                value={transactionNumber}
                                                onChange={(e) => setTransactionNumber(e.target.value)}
                                                placeholder="Enter the Sham Cash transaction number"
                                                required
                                            />
                                        </div>
                                        <button type="submit" className="wallet-submit-btn" disabled={submitting}>
                                            {submitting ? "Submitting..." : "Submit Transaction Number"}
                                        </button>
                                    </form>
                                </>
                            ) : (
                                <p className="empty-hint">
                                    Create a deposit request first, then submit the transaction number from your
                                    Sham Cash transfer.
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="wallet-list">
                        <h2>My Deposit Requests</h2>
                        {loading ? (
                            <p>Loading...</p>
                        ) : deposits.length === 0 ? (
                            <p className="empty-hint">No deposit requests yet.</p>
                        ) : (
                            <div className="deposit-cards">
                                {deposits.map((deposit) => (
                                    <div key={deposit.id} className={`deposit-card status-${deposit.status}`}>
                                        <div className="deposit-top">
                                            <span className="deposit-amount">
                                                ${Number(deposit.amount).toFixed(2)}
                                            </span>
                                            <span className={`status-badge ${deposit.status}`}>
                                                {statusIcon[deposit.status]} {statusLabel[deposit.status] || deposit.status}
                                            </span>
                                        </div>
                                        <div className="deposit-meta">
                                            <span>Ref: {deposit.reference_code}</span>
                                            <span>Tx: {deposit.transaction_number || "—"}</span>
                                            <span>{new Date(deposit.created_at).toLocaleString()}</span>
                                        </div>
                                        {deposit.status === "rejected" && deposit.rejection_reason && (
                                            <p className="rejection-reason">Reason: {deposit.rejection_reason}</p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </PageTransition>
    )
}
