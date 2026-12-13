
import { useEffect, useMemo, useState } from "react";
import {
    RefreshCw,
    Search,
    ArrowDownToLine,
    ArrowUpFromLine,
    History
} from "lucide-react";

import API from "../services/api";

function Transactions() {
    const [transactions, setTransactions] = useState([]);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch transaction history
    const fetchTransactions = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/stock/transactions");

            setTransactions(response.data.data || []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load transactions."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, []);

    // Search and filter transactions
    const filteredTransactions = useMemo(() => {
        return transactions.filter((item) => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                item.productName?.toLowerCase().includes(searchText) ||
                item.sku?.toLowerCase().includes(searchText) ||
                item.note?.toLowerCase().includes(searchText);

            const matchesFilter =
                filter === "ALL" || item.type === filter;

            return matchesSearch && matchesFilter;
        });
    }, [transactions, search, filter]);

    const stockInCount = transactions.filter(
        (item) => item.type === "IN"
    ).length;

    const stockOutCount = transactions.filter(
        (item) => item.type === "OUT"
    ).length;

    const totalStockIn = transactions
        .filter((item) => item.type === "IN")
        .reduce((total, item) => total + item.quantity, 0);

    const totalStockOut = transactions
        .filter((item) => item.type === "OUT")
        .reduce((total, item) => total + item.quantity, 0);

    return (
        <div className="transactions-page">

            {/* Heading */}
            <div className="page-heading">
                <div>
                    <h1>Transactions</h1>
                    <p>Track all inventory stock movements.</p>
                </div>

                <button
                    className="refresh-btn"
                    onClick={fetchTransactions}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="transaction-error">{error}</div>
            )}

            {/* Summary Cards */}
            <div className="transaction-summary">

                <div className="transaction-summary-card">
                    <History size={25} />
                    <div>
                        <h3>{transactions.length}</h3>
                        <p>Total Transactions</p>
                    </div>
                </div>

                <div className="transaction-summary-card">
                    <ArrowDownToLine size={25} />
                    <div>
                        <h3>{stockInCount}</h3>
                        <p>Stock In Records</p>
                        <small>{totalStockIn} units added</small>
                    </div>
                </div>

                <div className="transaction-summary-card">
                    <ArrowUpFromLine size={25} />
                    <div>
                        <h3>{stockOutCount}</h3>
                        <p>Stock Out Records</p>
                        <small>{totalStockOut} units removed</small>
                    </div>
                </div>

            </div>

            {/* Search and Filter */}
            <div className="transaction-toolbar">

                <div className="transaction-search">
                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="Search product, SKU or note..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                >
                    <option value="ALL">All Transactions</option>
                    <option value="IN">Stock In</option>
                    <option value="OUT">Stock Out</option>
                </select>

            </div>

            {/* Transactions Table */}
            <div className="transaction-table-card">

                <div className="transaction-table-heading">
                    <h2>Transaction History</h2>
                    <span>
                        {filteredTransactions.length} records
                    </span>
                </div>

                {loading ? (
                    <p className="transaction-empty">
                        Loading transactions...
                    </p>
                ) : filteredTransactions.length === 0 ? (
                    <div className="transaction-empty">
                        <History size={40} />
                        <h3>No transactions found</h3>
                        <p>Try changing your search or filter.</p>
                    </div>
                ) : (

                    <div className="transaction-table-responsive">

                        <table>
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>SKU</th>
                                    <th>Movement</th>
                                    <th>Quantity</th>
                                    <th>Previous Stock</th>
                                    <th>New Stock</th>
                                    <th>Reason</th>
                                    <th>Date</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredTransactions.map((item) => (
                                    <tr key={item._id}>

                                        <td>
                                            <strong>{item.productName}</strong>
                                        </td>

                                        <td>{item.sku}</td>

                                        <td>
                                            <span className={
                                                item.type === "IN"
                                                    ? "transaction-type in"
                                                    : "transaction-type out"
                                            }>
                                                {item.type === "IN"
                                                    ? "Stock In"
                                                    : "Stock Out"}
                                            </span>
                                        </td>

                                        <td>
                                            <strong>{item.quantity}</strong>
                                        </td>

                                        <td>{item.previousQuantity}</td>

                                        <td>{item.newQuantity}</td>

                                        <td>{item.note || "-"}</td>

                                        <td>
                                            {new Date(
                                                item.createdAt
                                            ).toLocaleString("en-IN")}
                                        </td>

                                    </tr>
                                ))}
                            </tbody>
                        </table>

                    </div>
                )}

            </div>

        </div>
    );
}

export default Transactions;
