
import { useEffect, useState } from "react";
import {
    Boxes,
    Package,
    ArrowDownToLine,
    ArrowUpFromLine,
    RefreshCw
} from "lucide-react";
import API from "../services/api";

function StockManagement() {
    const [products, setProducts] = useState([]);
    const [transactions, setTransactions] = useState([]);

    const [productId, setProductId] = useState("");
    const [type, setType] = useState("IN");
    const [quantity, setQuantity] = useState("");
    const [note, setNote] = useState("");

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Fetch products and transaction history
    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [productResponse, transactionResponse] =
                await Promise.all([
                    API.get("/products"),
                    API.get("/stock/transactions")
                ]);

            const productList = productResponse.data.data || [];
            setProducts(productList);
            setTransactions(transactionResponse.data.data || []);

            // Select the first product automatically
            if (productList.length > 0) {
                setProductId((currentId) => {
                    const exists = productList.some(
                        (product) => product._id === currentId
                    );

                    return exists ? currentId : productList[0]._id;
                });
            } else {
                setProductId("");
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load stock information."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Find selected product
    const selectedProduct = products.find(
        (product) => product._id === productId
    );

    // Handle stock movement
    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        const enteredQuantity = Number(quantity);

        if (!productId) {
            setError("Please select a product.");
            return;
        }

        if (
            !Number.isInteger(enteredQuantity) ||
            enteredQuantity <= 0
        ) {
            setError("Please enter a valid positive whole number.");
            return;
        }

        if (
            type === "OUT" &&
            enteredQuantity > Number(selectedProduct?.quantity || 0)
        ) {
            setError("Insufficient stock available.");
            return;
        }

        try {
            setSubmitting(true);

            const endpoint =
                type === "IN" ? "/stock/in" : "/stock/out";

            const response = await API.post(endpoint, {
                productId,
                quantity: enteredQuantity,
                note
            });

            setMessage(response.data.message);

            setQuantity("");
            setNote("");

            // Refresh product quantities and transaction history
            await fetchData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Stock operation failed."
            );
        } finally {
            setSubmitting(false);
        }
    };

    const totalUnits = products.reduce(
        (total, product) =>
            total + (Number(product.quantity) || 0),
        0
    );

    return (
        <div className="stock-page">

            {/* Page Heading */}
            <div className="page-heading">
                <div>
                    <h1>Stock Management</h1>
                    <p>Manage stock-in and stock-out operations.</p>
                </div>

                <button
                    className="refresh-btn"
                    onClick={fetchData}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {/* Summary Cards */}
            <div className="stock-summary">

                <div className="stock-summary-card">
                    <Package size={25} />
                    <div>
                        <h3>{products.length}</h3>
                        <p>Total Products</p>
                    </div>
                </div>

                <div className="stock-summary-card">
                    <Boxes size={25} />
                    <div>
                        <h3>{totalUnits.toLocaleString("en-IN")}</h3>
                        <p>Total Stock Units</p>
                    </div>
                </div>

                <div className="stock-summary-card">
                    <ArrowDownToLine size={25} />
                    <div>
                        <h3>
                            {transactions.filter(
                                (item) => item.type === "IN"
                            ).length}
                        </h3>
                        <p>Stock In Records</p>
                    </div>
                </div>

                <div className="stock-summary-card">
                    <ArrowUpFromLine size={25} />
                    <div>
                        <h3>
                            {transactions.filter(
                                (item) => item.type === "OUT"
                            ).length}
                        </h3>
                        <p>Stock Out Records</p>
                    </div>
                </div>

            </div>

            {/* Messages */}
            {message && (
                <div className="stock-success">{message}</div>
            )}

            {error && (
                <div className="stock-error">{error}</div>
            )}

            {/* Stock Form */}
            <div className="stock-form-card">
                <h2>Update Stock</h2>
                <p>Add new inventory or remove existing stock.</p>

                {loading ? (
                    <p>Loading products...</p>
                ) : products.length === 0 ? (
                    <p>No products available. Add a product first.</p>
                ) : (
                    <form onSubmit={handleSubmit}>

                        <div className="stock-form-grid">

                            <div className="form-group">
                                <label>Select Product</label>

                                <select
                                    value={productId}
                                    onChange={(e) =>
                                        setProductId(e.target.value)
                                    }
                                    required
                                >
                                    {products.map((product) => (
                                        <option
                                            key={product._id}
                                            value={product._id}
                                        >
                                            {product.name} ({product.sku})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Operation Type</label>

                                <select
                                    value={type}
                                    onChange={(e) =>
                                        setType(e.target.value)
                                    }
                                >
                                    <option value="IN">Stock In</option>
                                    <option value="OUT">Stock Out</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Quantity</label>

                                <input
                                    type="number"
                                    min="1"
                                    step="1"
                                    placeholder="Enter quantity"
                                    value={quantity}
                                    onChange={(e) =>
                                        setQuantity(e.target.value)
                                    }
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Reason / Note</label>

                                <input
                                    type="text"
                                    placeholder="Example: New stock received"
                                    value={note}
                                    onChange={(e) =>
                                        setNote(e.target.value)
                                    }
                                />
                            </div>

                        </div>

                        {selectedProduct && (
                            <div className="current-stock">
                                Current Stock:
                                <strong>
                                    {" "}{selectedProduct.quantity} units
                                </strong>
                            </div>
                        )}

                        <button
                            type="submit"
                            className="stock-submit-btn"
                            disabled={submitting}
                        >
                            {submitting
                                ? "Processing..."
                                : type === "IN"
                                    ? "Add Stock"
                                    : "Remove Stock"}
                        </button>

                    </form>
                )}
            </div>

            {/* Product Stock Table */}
            <div className="stock-table-card">
                <h2>Current Product Stock</h2>

                <div className="table-responsive">
                    <table>
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>SKU</th>
                                <th>Current Quantity</th>
                                <th>Reorder Level</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {products.map((product) => {
                                const lowStock =
                                    Number(product.quantity) <=
                                    Number(product.reorderLevel);

                                return (
                                    <tr key={product._id}>
                                        <td>{product.name}</td>
                                        <td>{product.sku}</td>
                                        <td>{product.quantity}</td>
                                        <td>{product.reorderLevel}</td>
                                        <td>
                                            <span className={
                                                lowStock
                                                    ? "stock-badge low"
                                                    : "stock-badge available"
                                            }>
                                                {lowStock
                                                    ? "Low Stock"
                                                    : "Available"}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}

                            {products.length === 0 && !loading && (
                                <tr>
                                    <td colSpan="5">
                                        No products available.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Recent Transactions */}
            <div className="stock-table-card">
                <h2>Recent Stock Movements</h2>

                <div className="table-responsive">
                    <table>
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>SKU</th>
                                <th>Type</th>
                                <th>Quantity</th>
                                <th>Previous</th>
                                <th>New Stock</th>
                                <th>Date</th>
                            </tr>
                        </thead>

                        <tbody>
                            {transactions.slice(0, 10).map((item) => (
                                <tr key={item._id}>
                                    <td>{item.productName}</td>
                                    <td>{item.sku}</td>
                                    <td>
                                        <span className={
                                            item.type === "IN"
                                                ? "stock-badge available"
                                                : "stock-badge low"
                                        }>
                                            {item.type}
                                        </span>
                                    </td>
                                    <td>{item.quantity}</td>
                                    <td>{item.previousQuantity}</td>
                                    <td>{item.newQuantity}</td>
                                    <td>
                                        {new Date(
                                            item.createdAt
                                        ).toLocaleDateString("en-IN")}
                                    </td>
                                </tr>
                            ))}

                            {transactions.length === 0 && !loading && (
                                <tr>
                                    <td colSpan="7">
                                        No stock movements recorded yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    );
}

export default StockManagement;
