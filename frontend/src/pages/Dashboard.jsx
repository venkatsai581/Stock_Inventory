import { Link } from "react-router-dom";
import { Package, Boxes, IndianRupee, AlertTriangle, CircleCheck } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import useFetch from "../hooks/useFetch";
import { money, count, dateTime, stockStatus } from "../utils/format";
import { Alert, PageHeader, StatCard, StatusBadge, TypeBadge } from "../components/ui";

const compact = new Intl.NumberFormat("en-IN", { notation: "compact" });

const Dashboard = () => {
    const { data, error, loading, reload } = useFetch("/dashboard/stats");

    if (!data) {
        return (
            <>
                <PageHeader title="Dashboard" subtitle="Inventory overview" onRefresh={reload} loading={loading} />
                {error ? <Alert>{error}</Alert> : <p className="empty">Loading dashboard...</p>}
            </>
        );
    }

    const { stats, categories, recentTransactions } = data;
    const attention = [...data.outOfStockProducts, ...data.lowStockProducts];

    return (
        <>
            <PageHeader title="Dashboard" subtitle="Inventory overview and stock alerts" onRefresh={reload} loading={loading} />
            <Alert>{error}</Alert>

            <div className="stats">
                <StatCard icon={Package} label="Total Products" value={count(stats.totalProducts)} />
                <StatCard icon={Boxes} label="Stock Units" value={count(stats.totalQuantity)} />
                <StatCard icon={IndianRupee} label="Inventory Value" value={money(stats.inventoryValue)} tone="green" />
                <StatCard icon={AlertTriangle} label="Need Restocking" tone="orange"
                    value={count(attention.length)}
                    note={`${stats.outOfStockCount} out, ${stats.lowStockCount} low`} />
            </div>

            <div className="columns">
                <section className="card">
                    <h2>Stock alerts</h2>
                    {attention.length === 0 ? (
                        <p className="success-text"><CircleCheck size={18} /> Every product is above its reorder level.</p>
                    ) : (
                        <ul className="list scroll">
                            {attention.map((p) => (
                                <li key={p._id}>
                                    <div>
                                        <strong>{p.name}</strong>
                                        <small>{p.quantity} left, reorder at {p.reorderLevel}</small>
                                    </div>
                                    <StatusBadge status={stockStatus(p)} />
                                    <Link className="btn small" to={`/stock?product=${p._id}`}>Restock</Link>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                <section className="card">
                    <h2>Stock value by category</h2>
                    {categories.length === 0 ? (
                        <p className="muted">Add products to see this chart.</p>
                    ) : (
                        <ResponsiveContainer width="100%" height={Math.max(160, categories.length * 42)}>
                            <BarChart data={categories} layout="vertical" margin={{ left: 0, right: 16 }}>
                                <CartesianGrid horizontal={false} stroke="#e2e8f0" />
                                <XAxis type="number" tickFormatter={(v) => compact.format(v)} fontSize={12} />
                                <YAxis type="category" dataKey="name" width={100} fontSize={12} />
                                <Tooltip formatter={(v) => [money(v), "Value"]} />
                                <Bar dataKey="value" fill="#2563eb" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </section>
            </div>

            <section className="card">
                <div className="card-heading">
                    <h2>Recent stock movements</h2>
                    <Link to="/transactions">View all</Link>
                </div>
                {recentTransactions.length === 0 ? (
                    <p className="muted">No stock movements yet.</p>
                ) : (
                    <ul className="list">
                        {recentTransactions.map((t) => (
                            <li key={t._id}>
                                <div>
                                    <strong>{t.productName}</strong>
                                    <small>{dateTime(t.createdAt)}{t.performedByName && `, by ${t.performedByName}`}</small>
                                </div>
                                <TypeBadge type={t.type} />
                                <strong>{t.type === "IN" ? "+" : "-"}{t.quantity}</strong>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </>
    );
};

export default Dashboard;
