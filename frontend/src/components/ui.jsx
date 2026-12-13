import { useEffect, useRef, useState } from "react";
import { RefreshCw, Search, X } from "lucide-react";

export const PageHeader = ({ title, subtitle, onRefresh, loading, children }) => (
    <div className="page-header">
        <div>
            <h1>{title}</h1>
            <p>{subtitle}</p>
        </div>
        <div className="page-actions">
            {onRefresh && (
                <button type="button" className="btn" onClick={onRefresh} disabled={loading}>
                    <RefreshCw size={16} className={loading ? "spin" : ""} /> Refresh
                </button>
            )}
            {children}
        </div>
    </div>
);

export const StatCard = ({ icon: Icon, label, value, note, tone = "blue" }) => (
    <div className="stat-card">
        <span className={`stat-icon ${tone}`}><Icon size={22} /></span>
        <div>
            <p>{label}</p>
            <strong>{value}</strong>
            {note && <small>{note}</small>}
        </div>
    </div>
);

export const SearchBox = ({ value, onChange, placeholder }) => (
    <label className="search-box">
        <Search size={18} />
        <input type="search" value={value} placeholder={placeholder} aria-label={placeholder}
            onChange={(e) => onChange(e.target.value)} />
    </label>
);

const STATUS_LABELS = { in: "In Stock", low: "Low Stock", out: "Out of Stock" };
export const StatusBadge = ({ status }) => <span className={`badge ${status}`}>{STATUS_LABELS[status]}</span>;

export const TypeBadge = ({ type }) => (
    <span className={`badge ${type === "IN" ? "in" : "out"}`}>{type === "IN" ? "Stock In" : "Stock Out"}</span>
);

export const Alert = ({ children }) => (children ? <div className="alert" role="alert">{children}</div> : null);

export const Empty = ({ icon: Icon, title, children }) => (
    <div className="empty">
        {Icon && <Icon size={36} />}
        <h3>{title}</h3>
        {children && <p>{children}</p>}
    </div>
);

export const Pagination = ({ page, pages, onChange }) =>
    pages > 1 ? (
        <div className="pagination">
            <button type="button" className="btn" disabled={page <= 1} onClick={() => onChange(page - 1)}>Previous</button>
            <span>Page {page} of {pages}</span>
            <button type="button" className="btn" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</button>
        </div>
    ) : null;

// The native <dialog> gives focus trapping and Escape-to-close
export const Modal = ({ title, onClose, children }) => {
    const ref = useRef(null);

    useEffect(() => {
        const dialog = ref.current;
        dialog.showModal();
        return () => dialog.close();
    }, []);

    return (
        <dialog ref={ref} className="modal" aria-label={title}
            onCancel={(e) => { e.preventDefault(); onClose(); }}>
            <div className="modal-heading">
                <h2>{title}</h2>
                <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={20} /></button>
            </div>
            {children}
        </dialog>
    );
};

export const ConfirmDialog = ({ title, message, confirmLabel = "Delete", onConfirm, onClose }) => {
    const [busy, setBusy] = useState(false);

    const confirm = async () => {
        setBusy(true);
        await onConfirm();
        onClose();
    };

    return (
        <Modal title={title} onClose={onClose}>
            <p>{message}</p>
            <div className="form-actions">
                <button type="button" className="btn" onClick={onClose}>Cancel</button>
                <button type="button" className="btn danger" onClick={confirm} disabled={busy}>
                    {busy ? "Please wait..." : confirmLabel}
                </button>
            </div>
        </Modal>
    );
};
