import { useContext, useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { AuthContext } from "../../components/context/AuthContext"
import api from "../../utils/api"
import toast from "react-hot-toast"
import { FaCheck, FaTimes, FaUserShield, FaSyncAlt, FaExclamationCircle } from "react-icons/fa"
import "./Deposits.css"

const statusLabel = {
    pending: "Pending",
    approved: "Approved",
    rejected: "Rejected",
}

const filterTabs = ["pending", "approved", "rejected", "all"]

export default function Deposits() {
    const { user } = useContext(AuthContext)
    const [deposits, setDeposits] = useState([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState("pending")
    const [modal, setModal] = useState(null)
    const [rejectReason, setRejectReason] = useState("")
    const [confirming, setConfirming] = useState(false)

    useEffect(() => {
        if (!user || !user.isAdmin) {
            return
        }
        fetchDeposits()
    }, [user])

    const fetchDeposits = async () => {
        try {
            setLoading(true)
            const res = await api.get("/admin/deposits")
            setDeposits(res.data.data || [])
        } catch (error) {
            console.error("Error fetching deposits:", error)
            toast.error("Failed to load deposit requests")
        } finally {
            setLoading(false)
        }
    }

    const openApprove = (deposit) => {
        setRejectReason("")
        setModal({ type: "approve", deposit })
    }

    const openReject = (deposit) => {
        setRejectReason("")
        setModal({ type: "reject", deposit })
    }

    const closeModal = () => {
        if (confirming) return
        setModal(null)
    }

    const handleConfirm = async () => {
        if (!modal) return
        const { type, deposit } = modal

        if (type === "reject" && !rejectReason.trim()) {
            toast.error("Please enter the rejection reason")
            return
        }

        setConfirming(true)
        try {
            if (type === "approve") {
                await api.put(`/admin/deposits/${deposit.id}/approve`)
                toast.success("Deposit approved and balance updated")
            } else {
                await api.put(`/admin/deposits/${deposit.id}/reject`, {
                    rejection_reason: rejectReason.trim(),
                })
                toast.success("Deposit request rejected")
            }
            setModal(null)
            fetchDeposits()
        } catch (error) {
            toast.error(error.response?.data?.message || `Failed to ${type} deposit`)
        } finally {
            setConfirming(false)
        }
    }

    if (!user || !user.isAdmin) {
        return (
            <div className="admin-access-denied">
                <div className="access-denied-content">
                    <FaUserShield size={60} />
                    <h2>Access Denied</h2>
                    <p>Admin privileges required to access this page.</p>
                    <Link to="/">Return to Home</Link>
                </div>
            </div>
        )
    }

    const filteredDeposits = filter === "all" ? deposits : deposits.filter((d) => d.status === filter)

    return (
        <div className="deposits-page">
            <div className="container">
                <div className="deposits-header">
                    <div className="header-content">
                        <h1>Deposit Requests</h1>
                        <p className="subtitle">Review Sham Cash transfers and approve or reject them</p>
                    </div>
                    <div className="header-actions">
                        <button className="refresh-btn" onClick={fetchDeposits}>
                            <FaSyncAlt /> Refresh
                        </button>
                    </div>
                </div>

                <div className="filter-tabs">
                    {filterTabs.map((tab) => {
                        const count =
                            tab === "all"
                                ? deposits.length
                                : deposits.filter((d) => d.status === tab).length
                        return (
                            <button
                                key={tab}
                                className={`tab-btn ${filter === tab ? "active" : ""}`}
                                onClick={() => setFilter(tab)}
                            >
                                {tab.charAt(0).toUpperCase() + tab.slice(1)} ({count})
                            </button>
                        )
                    })}
                </div>

                {loading ? (
                    <p className="loading-text">Loading...</p>
                ) : filteredDeposits.length === 0 ? (
                    <p className="loading-text">No deposit requests found.</p>
                ) : (
                    <div className="deposits-grid">
                        {filteredDeposits.map((deposit) => (
                            <div key={deposit.id} className={`deposit-admin-card status-${deposit.status}`}>
                                <div className="deposit-admin-top">
                                    <div>
                                        <h3>{deposit.user?.name || "Unknown user"}</h3>
                                        <p className="deposit-email">{deposit.user?.email}</p>
                                    </div>
                                    <span className={`status-badge ${deposit.status}`}>
                                        {statusLabel[deposit.status] || deposit.status}
                                    </span>
                                </div>

                                <div className="deposit-admin-body">
                                    <div className="info-row">
                                        <span>Amount</span>
                                        <strong>${Number(deposit.amount).toFixed(2)}</strong>
                                    </div>
                                    <div className="info-row">
                                        <span>Reference Code</span>
                                        <strong>{deposit.reference_code}</strong>
                                    </div>
                                    <div className="info-row">
                                        <span>Transaction No.</span>
                                        <strong>{deposit.transaction_number || "—"}</strong>
                                    </div>
                                    <div className="info-row">
                                        <span>Created</span>
                                        <strong>{new Date(deposit.created_at).toLocaleString()}</strong>
                                    </div>
                                    {deposit.reviewed_at && (
                                        <div className="info-row">
                                            <span>Reviewed</span>
                                            <strong>{new Date(deposit.reviewed_at).toLocaleString()}</strong>
                                        </div>
                                    )}
                                    {deposit.rejection_reason && (
                                        <div className="info-row reason-row">
                                            <span>Reason</span>
                                            <strong>{deposit.rejection_reason}</strong>
                                        </div>
                                    )}
                                </div>

                                {deposit.status === "pending" && (
                                    <div className="deposit-admin-actions">
                                        <button
                                            className="approve-btn"
                                            onClick={() => openApprove(deposit)}
                                        >
                                            <FaCheck /> Approve
                                        </button>
                                        <button
                                            className="reject-btn"
                                            onClick={() => openReject(deposit)}
                                        >
                                            <FaTimes /> Reject
                                        </button>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {modal && (
                <div className="confirm-overlay" onClick={closeModal}>
                    <div className={`confirm-modal ${modal.type}`} onClick={(e) => e.stopPropagation()}>
                        <div className="confirm-modal-icon">
                            {modal.type === "approve" ? <FaCheck /> : <FaExclamationCircle />}
                        </div>
                        <h3>{modal.type === "approve" ? "Approve Deposit" : "Reject Deposit"}</h3>
                        <p className="confirm-modal-text">
                            {modal.type === "approve" ? (
                                <>
                                    Add <strong>${Number(modal.deposit.amount).toFixed(2)}</strong> to{" "}
                                    <strong>{modal.deposit.user?.name || "this user"}</strong>&apos;s balance?
                                </>
                            ) : (
                                <>
                                    Reject the deposit request of{" "}
                                    <strong>${Number(modal.deposit.amount).toFixed(2)}</strong> from{" "}
                                    <strong>{modal.deposit.user?.name || "this user"}</strong>?
                                </>
                            )}
                        </p>

                        {modal.type === "reject" && (
                            <textarea
                                className="reject-reason-input"
                                placeholder="Enter the rejection reason..."
                                value={rejectReason}
                                onChange={(e) => setRejectReason(e.target.value)}
                                rows={3}
                                autoFocus
                            />
                        )}

                        <div className="confirm-modal-actions">
                            <button className="modal-cancel-btn" onClick={closeModal} disabled={confirming}>
                                Cancel
                            </button>
                            <button
                                className={`modal-confirm-btn ${modal.type}`}
                                onClick={handleConfirm}
                                disabled={confirming}
                            >
                                {confirming
                                    ? "Processing..."
                                    : modal.type === "approve"
                                      ? "Approve"
                                      : "Reject"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
