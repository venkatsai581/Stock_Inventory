
import { useEffect, useMemo, useState } from "react";
import { Tags, Package, Search, RefreshCw } from "lucide-react";
import API from "../services/api";

function Categories() {
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/products");
            setProducts(response.data.data || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load categories."
            );
        } finally {
            setLoading(false);
        }
    };

    // Generate categories from the existing product records
    const categories = useMemo(() => {
        const categoryMap = {};

        products.forEach((product) => {
            const categoryName = product.category?.trim();

            if (!categoryName) return;

            if (!categoryMap[categoryName]) {
                categoryMap[categoryName] = {
                    name: categoryName,
                    totalProducts: 0,
                    totalQuantity: 0,
                    inventoryValue: 0
                };
            }

            categoryMap[categoryName].totalProducts += 1;

            categoryMap[categoryName].totalQuantity +=
                Number(product.quantity || 0);

            categoryMap[categoryName].inventoryValue +=
                Number(product.price || 0) *
                Number(product.quantity || 0);
        });

        return Object.values(categoryMap);
    }, [products]);

    const filteredCategories = categories.filter((category) =>
        category.name.toLowerCase().includes(search.toLowerCase())
    );

    const totalItems = categories.reduce(
        (total, category) => total + category.totalQuantity,
        0
    );

    const totalValue = categories.reduce(
        (total, category) => total + category.inventoryValue,
        0
    );

    return (
        <div className="categories-page">

            <div className="products-heading">
                <div>
                    <h1>Categories</h1>
                    <p>View and organize your product categories.</p>
                </div>

                <button className="refresh-button" onClick={fetchProducts}>
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="category-summary">
                <div className="category-summary-card">
                    <Tags size={24} />
                    <div>
                        <p>Total Categories</p>
                        <h2>{categories.length}</h2>
                    </div>
                </div>

                <div className="category-summary-card">
                    <Package size={24} />
                    <div>
                        <p>Total Stock Units</p>
                        <h2>{totalItems}</h2>
                    </div>
                </div>

                <div className="category-summary-card">
                    <span className="rupee-icon">₹</span>
                    <div>
                        <p>Total Inventory Value</p>
                        <h2>₹{totalValue.toLocaleString("en-IN")}</h2>
                    </div>
                </div>
            </div>

            <div className="category-toolbar">
                <div className="product-search">
                    <Search size={18} />
                    <input
                        type="text"
                        placeholder="Search categories..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <p className="empty-message">Loading categories...</p>
            ) : filteredCategories.length === 0 ? (
                <div className="category-empty">
                    <Tags size={40} />
                    <h3>No categories found</h3>
                    <p>
                        Add products with category names to see them here.
                    </p>
                </div>
            ) : (
                <div className="category-grid">
                    {filteredCategories.map((category) => (
                        <div
                            className="category-card"
                            key={category.name}
                        >
                            <div className="category-card-icon">
                                <Tags size={24} />
                            </div>

                            <h3>{category.name}</h3>

                            <p>
                                {category.totalProducts} product(s)
                            </p>

                            <div className="category-details">
                                <div>
                                    <span>Stock Units</span>
                                    <strong>{category.totalQuantity}</strong>
                                </div>

                                <div>
                                    <span>Stock Value</span>
                                    <strong>
                                        ₹{category.inventoryValue.toLocaleString("en-IN")}
                                    </strong>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

        </div>
    );
}

export default Categories;
