
import { useEffect, useMemo, useState } from "react";
import { Building2, Package, Boxes, IndianRupee, RefreshCw, Search } from "lucide-react";
import API from "../services/api";

function Suppliers() {
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchProducts = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/products");
            setProducts(response.data.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load supplier information."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    // Group products by supplier name
    const suppliers = useMemo(() => {
        const grouped = {};

        products.forEach((product) => {
            const supplierName = product.supplier?.trim() || "Unknown Supplier";

            if (!grouped[supplierName]) {
                grouped[supplierName] = {
                    name: supplierName,
                    products: 0,
                    totalQuantity: 0,
                    inventoryValue: 0
                };
            }

            grouped[supplierName].products += 1;
            grouped[supplierName].totalQuantity += Number(product.quantity) || 0;

            grouped[supplierName].inventoryValue +=
                (Number(product.price) || 0) *
                (Number(product.quantity) || 0);
        });

        return Object.values(grouped);
    }, [products]);

    const filteredSuppliers = suppliers.filter((supplier) =>
        supplier.name.toLowerCase().includes(search.toLowerCase())
    );

    const totalSuppliers = suppliers.length;
    const totalProducts = products.length;

    const totalInventoryValue = products.reduce(
        (total, product) =>
            total +
            (Number(product.price) || 0) *
            (Number(product.quantity) || 0),
        0
    );

    return (
        <div className="suppliers-page">

            <div className="page-heading">
                <div>
                    <h1>Suppliers</h1>
                    <p>View suppliers associated with your inventory.</p>
                </div>

                <button className="refresh-btn" onClick={fetchProducts}>
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="supplier-summary">

                <div className="supplier-summary-card">
                    <Building2 size={25} />
                    <div>
                        <h3>{totalSuppliers}</h3>
                        <p>Total Suppliers</p>
                    </div>
                </div>

                <div className="supplier-summary-card">
                    <Package size={25} />
                    <div>
                        <h3>{totalProducts}</h3>
                        <p>Products Supplied</p>
                    </div>
                </div>

                <div className="supplier-summary-card">
                    <IndianRupee size={25} />
                    <div>
                        <h3>
                            ₹{totalInventoryValue.toLocaleString("en-IN")}
                        </h3>
                        <p>Inventory Value</p>
                    </div>
                </div>

            </div>

            <div className="supplier-toolbar">
                <div className="search-box">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search suppliers..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <p className="loading-message">Loading suppliers...</p>
            ) : filteredSuppliers.length === 0 ? (
                <div className="empty-state">
                    <Building2 size={40} />
                    <h3>No suppliers found</h3>
                    <p>
                        Add supplier names to your products to see them here.
                    </p>
                </div>
            ) : (
                <div className="supplier-grid">

                    {filteredSuppliers.map((supplier) => (
                        <div className="supplier-card" key={supplier.name}>

                            <div className="supplier-icon">
                                <Building2 size={25} />
                            </div>

                            <h3>{supplier.name}</h3>

                            <div className="supplier-details">
                                <p>
                                    <Package size={16} />
                                    Products: <strong>{supplier.products}</strong>
                                </p>

                                <p>
                                    <Boxes size={16} />
                                    Total Units: <strong>{supplier.totalQuantity}</strong>
                                </p>

                                <p>
                                    <IndianRupee size={16} />
                                    Inventory Value:
                                    <strong>
                                        ₹{supplier.inventoryValue.toLocaleString("en-IN")}
                                    </strong>
                                </p>
                            </div>

                        </div>
                    ))}

                </div>
            )}

        </div>
    );
}

export default Suppliers;
