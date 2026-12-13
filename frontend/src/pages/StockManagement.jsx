import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ArrowDownToLine, ArrowUpFromLine } from "lucide-react";
import { useToast } from "../context/ToastContext";
import useFetch from "../hooks/useFetch";
import API, { errorMessage } from "../services/api";
import { dateTime, stockStatus } from "../utils/format";
import { Alert, PageHeader, StatusBadge, TypeBadge } from "../components/ui";

function StockManagement() {
    const toast = useToast();
    const [params] = useSearchParams();
    const products = useFetch("/products");
    const history = useFetch("/stock/transactions", { limit: 8 });

    // Nothing is preselected (unless arriving from an alert) to avoid updating the wrong item
    const [productId, setProductId] = useState(params.get("product") || "");
    const [type, setType] = useState("IN");
    const [quantity, setQuantity] = useState("");
    const [note, setNote] = useState("");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    const list = [...(products.data?.data || [])].sort((a, b) => a.name.localeCompare(b.name));
    const selected = list.find((p) => p._id === productId);
    const amount = Number(quantity);
    const valid = Number.isInteger(amount) && amount > 0;
    const after = selected && valid ? selected.quantity + (type === "IN" ? amount : -amount) : null;

    const refresh = () => Promise.all([products.reload(), history.reload()]);

    const submit = async (e) => {
        e.preventDefault();
        setError("");
        if (!selected) return setError("Please select a product.");
        if (!valid) return setError("Enter a positive whole number.");

        setBusy(true);
        try {
            const response = await API.post(`/stock/${type.toLowerCase()}`, { productId, quantity: amount, note });
            toast(response.data.message);
            setQuantity("");
            setNote("");
        } catch (err) {
            setError(errorMessage(err, "Stock operation failed."));
        }
        await refresh();
        setBusy(false);
    };

    return (
        <>
            <PageHeader title="Stock Management" subtitle="Record stock received and stock issued"
                onRefresh={refresh} loading={products.loading} />
            <Alert>{error || products.error || history.error}</Alert>

            <div className="columns">
                <section className="card">
                    <h2>Update stock</h2>
                    <form className="form" onSubmit={submit}>
                        <div className="segmented" role="group" aria-label="Operation type">
                            <button type="button" aria-pressed={type === "IN"} onClick={() => setType("IN")}>
                                <ArrowDownToLine size={17} /> Stock In
                            </button>
                            <button type="button" aria-pressed={type === "OUT"} onClick={() => setType("OUT")}>
                                <ArrowUpFromLine size={17} /> Stock Out
                            </button>
                        </div>

                        <label>Product
                            <select value={selected ? productId : ""} onChange={(e) => setProductId(e.target.value)} required>
                                <option value="" disabled>{products.loading && !products.data ? "Loading..." : "Choose a product"}</option>
                                {list.map((p) => (
                                    <option key={p._id} value={p._id}>{p.name} ({p.sku}), {p.quantity} in stock</option>
                                ))}
                            </select>
                        </label>

                        <label>Quantity
                            <input type="number" min="1" step="1" value={quantity} required
                                max={type === "OUT" ? selected?.quantity : 1000000}
                                onChange={(e) => setQuantity(e.target.value)} />
                        </label>

                        <label>Reason / note
                            <input value={note} maxLength={200} placeholder="e.g. Purchase order received"
                                onChange={(e) => setNote(e.target.value)} />
                        </label>

                        {selected && (
                            <p className="hint">
                                Current stock: <strong>{selected.quantity}</strong>
                                {after !== null && <> → after this: <strong className={after < 0 ? "danger-text" : ""}>{after}</strong></>}
                            </p>
                        )}

                        <button type="submit" className="btn primary block" disabled={busy || (after !== null && after < 0)}>
                            {busy ? "Processing..." : type === "IN" ? "Add stock" : "Remove stock"}
                        </button>
                    </form>
                </section>

                <section className="card">
                    <h2>Recent movements</h2>
                    {history.data?.data.length ? (
                        <ul className="list">
                            {history.data.data.map((t) => (
                                <li key={t._id}>
                                    <div>
                                        <strong>{t.productName}</strong>
                                        <small>{dateTime(t.createdAt)}</small>
                                    </div>
                                    <TypeBadge type={t.type} />
                                    <strong>{t.previousQuantity} → {t.newQuantity}</strong>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="muted">{history.loading ? "Loading..." : "No stock movements yet."}</p>
                    )}
                </section>
            </div>

            <section className="card">
                <h2>Current stock</h2>
                <table className="table">
                    <thead>
                        <tr><th>Product</th><th>SKU</th><th>Quantity</th><th>Reorder level</th><th>Status</th></tr>
                    </thead>
                    <tbody>
                        {list.map((p) => (
                            <tr key={p._id}>
                                <td data-label="Product"><strong>{p.name}</strong></td>
                                <td data-label="SKU">{p.sku}</td>
                                <td data-label="Quantity">{p.quantity}</td>
                                <td data-label="Reorder level">{p.reorderLevel}</td>
                                <td data-label="Status"><StatusBadge status={stockStatus(p)} /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {!products.loading && list.length === 0 && <p className="empty">No products yet.</p>}
            </section>
        </>
    );
}

export default StockManagement;
