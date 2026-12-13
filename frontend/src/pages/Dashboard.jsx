
import { useEffect, useState } from "react";
import {
    Package,
    Boxes,
    IndianRupee,
    AlertTriangle,
    RefreshCw
} from "lucide-react";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from "recharts";

import API from "../services/api";

const Dashboard = () => {
    const [stats, setStats] = useState({
        totalProducts: 0,
        totalQuantity: 0,
        inventoryValue: 0,
        lowStockCount: 0,
        outOfStockCount: 0
    });

    const [lowStockProducts, setLowStockProducts] = useState([]);
    const [outOfStockProducts, setOutOfStockProducts] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const [dashboardResponse, productResponse] =
                await Promise.all([
                    API.get("/dashboard/stats"),
                    API.get("/products")
                ]);

            const dashboardData = dashboardResponse.data;
            const productData = productResponse.data;

            setStats(dashboardData.stats);
            setLowStockProducts(dashboardData.lowStockProducts || []);
            setOutOfStockProducts(dashboardData.outOfStockProducts || []);
            setProducts(productData.data || []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load dashboard information"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const chartData = products.slice(0, 8).map(product => ({
        name: product.name,
        quantity: Number(product.quantity || 0)
    }));

    if (loading) {
        return <div className="dashboard-page">Loading dashboard...</div>;
    }

    return (
        <div className="dashboard-page">

            <div className="dashboard-heading">
                <div>
                    <h1>Dashboard</h1>
                    <p>Inventory overview and stock alerts</p>
                </div>

                <button
                    className="dashboard-refresh"
                    onClick={fetchDashboard}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {error && (
                <div className="dashboard-error">{error}</div>
            )}

            {/* Summary cards */}
            <div className="dashboard-stats-grid">

                <div className="dashboard-stat-card">
                    <Package size={25} />
                    <h3>Total Products</h3>
                    <h2>{stats.totalProducts}</h2>
                </div>

                <div className="dashboard-stat-card">
                    <Boxes size={25} />
                    <h3>Total Stock Units</h3>
                    <h2>{stats.totalQuantity}</h2>
                </div>

                <div className="dashboard-stat-card">
                    <IndianRupee size={25} />
                    <h3>Inventory Value</h3>
                    <h2>
                        ₹{Number(stats.inventoryValue).toLocaleString("en-IN")}
                    </h2>
                </div>

                <div className="dashboard-stat-card">
                    <AlertTriangle size={25} />
                    <h3>Low Stock Items</h3>
                    <h2>{stats.lowStockCount}</h2>
                </div>

            </div>

            {/* Out of stock alerts */}
            <section className="dashboard-alert-section">
                <h2>Out of Stock Alerts</h2>

                {outOfStockProducts.length === 0 ? (
                    <p className="dashboard-success">
                        All products have available stock.
                    </p>
                ) : (
                    <div className="dashboard-alert-list">
                        {outOfStockProducts.map(product => (
                            <div key={product._id} className="dashboard-alert-item">
                                <strong>{product.name}</strong>
                                <span>Out of Stock</span>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Low stock alerts */}
            <section className="dashboard-alert-section">
                <h2>Low Stock Alerts</h2>

                {lowStockProducts.length === 0 ? (
                    <p className="dashboard-success">
                        No low-stock products currently.
                    </p>
                ) : (
                    <div className="dashboard-alert-list">
                        {lowStockProducts.map(product => (
                            <div key={product._id} className="dashboard-alert-item">
                                <strong>{product.name}</strong>
                                <span>
                                    {product.quantity} remaining
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* Inventory chart */}
            <section className="dashboard-chart-card">
                <h2>Product Stock Overview</h2>

                {chartData.length === 0 ? (
                    <p>No products available for the chart.</p>
                ) : (
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Bar dataKey="quantity" />
                        </BarChart>
                    </ResponsiveContainer>
                )}
            </section>

            {/* Product table */}
            <section className="dashboard-chart-card">
                <h2>Recent Products</h2>

                <div className="dashboard-table-wrapper">
                    <table className="dashboard-table">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>SKU</th>
                                <th>Quantity</th>
                                <th>Reorder Level</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {products.slice(0, 10).map(product => {
                                const quantity = Number(product.quantity || 0);
                                const reorderLevel = Number(product.reorderLevel || 0);

                                let status = "In Stock";

                                if (quantity === 0) {
                                    status = "Out of Stock";
                                } else if (quantity <= reorderLevel) {
                                    status = "Low Stock";
                                }

                                return (
                                    <tr key={product._id}>
                                        <td>{product.name}</td>
                                        <td>{product.sku}</td>
                                        <td>{quantity}</td>
                                        <td>{reorderLevel}</td>
                                        <td>{status}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </section>

        </div>
    );
};

export default Dashboard;
