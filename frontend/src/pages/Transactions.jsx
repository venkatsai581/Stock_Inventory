import { useState } from "react";
import { ArrowDownToLine, ArrowUpFromLine, History, Download } from "lucide-react";
import { useToast } from "../context/ToastContext";
import useFetch from "../hooks/useFetch";
import API, { errorMessage } from "../services/api";
import { count, dateTime } from "../utils/format";
import { Alert, Empty, PageHeader, Pagination, SearchBox, StatCard, TypeBadge } from "../components/ui";

// Turn the chosen local dates into exact start and end instants
const dayStart = (d) => (d ? new Date(`${d}T00:00:00`).toISOString() : "");
const dayEnd = (d) => (d ? new Date(`${d}T23:59:59.999`).toISOString() : "");

function Transactions() {
    const toast = useToast();
    const [filters, setFilters] = useState({ search: "", type: "", from: "", to: "" });
    const [page, setPage] = useState(1);

    const query = {
        search: filters.search, type: filters.type,
        from: dayStart(filters.from), to: dayEnd(filters.to)
    };
    const { data, error, loading, reload } = useFetch("/stock/transactions", { ...query, page, limit: 15 });
    const rows = data?.data || [];
    const summary = data?.summary;

    const setFilter = (key, value) => {
        setFilters({ ...filters, [key]: value });
        setPage(1);
    };

    const exportCsv = async () => {
        try {
            const response = await API.get("/stock/transactions/export", { params: query, responseType: "blob" });
            const url = URL.createObjectURL(response.data);
            const link = document.createElement("a");
            link.href = url;
            link.download = "stock-transactions.csv";
            link.click();
            URL.revokeObjectURL(url);
        } catch (err) {
            toast(errorMessage(err, "Export failed."), "error");
        }
    };

    return (
        <>
            <PageHeader title="Transactions" subtitle="Every stock movement, who made it and when" onRefresh={reload} loading={loading}>
                <button type="button" className="btn primary" onClick={exportCsv} disabled={!rows.length}>
                    <Download size={16} /> Export CSV
                </button>
            </PageHeader>
            <Alert>{error}</Alert>

            <div className="stats">
                <StatCard icon={History} label="Transactions" value={count(data?.total)} />
                <StatCard icon={ArrowDownToLine} label="Stock In" tone="green"
                    value={count(summary?.IN.units)} note={`Records: ${count(summary?.IN.count)}`} />
                <StatCard icon={ArrowUpFromLine} label="Stock Out" tone="orange"
                    value={count(summary?.OUT.units)} note={`Records: ${count(summary?.OUT.count)}`} />
            </div>

            <div className="toolbar">
                <SearchBox value={filters.search} onChange={(v) => setFilter("search", v)} placeholder="Search product, SKU, note or user..." />
                <select value={filters.type} onChange={(e) => setFilter("type", e.target.value)} aria-label="Type">
                    <option value="">All movements</option>
                    <option value="IN">Stock In</option>
                    <option value="OUT">Stock Out</option>
                </select>
                <label className="date-field">From
                    <input type="date" value={filters.from} max={filters.to || undefined} onChange={(e) => setFilter("from", e.target.value)} />
                </label>
                <label className="date-field">To
                    <input type="date" value={filters.to} min={filters.from || undefined} onChange={(e) => setFilter("to", e.target.value)} />
                </label>
            </div>

            <section className="card">
                {!data ? (
                    <p className="empty">{loading ? "Loading transactions..." : "Transactions could not be loaded."}</p>
                ) : rows.length === 0 ? (
                    <Empty icon={History} title="No transactions found">Try changing the search or filters.</Empty>
                ) : (
                    <>
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Date</th><th>Product</th><th>SKU</th><th>Movement</th><th>Quantity</th>
                                    <th>Stock</th><th>Reason</th><th>By</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((t) => (
                                    <tr key={t._id}>
                                        <td data-label="Date">{dateTime(t.createdAt)}</td>
                                        <td data-label="Product"><strong>{t.productName}</strong></td>
                                        <td data-label="SKU">{t.sku}</td>
                                        <td data-label="Movement"><TypeBadge type={t.type} /></td>
                                        <td data-label="Quantity">{t.quantity}</td>
                                        <td data-label="Stock">{t.previousQuantity} → {t.newQuantity}</td>
                                        <td data-label="Reason" className="wrap">{t.note || "-"}</td>
                                        <td data-label="By">{t.performedByName || "-"}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <Pagination page={data.page} pages={data.pages} onChange={setPage} />
                    </>
                )}
            </section>
        </>
    );
}

export default Transactions;
