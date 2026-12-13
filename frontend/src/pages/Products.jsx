
import { useAuth } from "../context/AuthContext";
import { useEffect, useMemo, useState } from "react";
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    Package,
    RefreshCw
} from "lucide-react";
import API from "../services/api";

const initialForm = {
    name: "",
    sku: "",
    description: "",
    category: "",
    supplier: "",
    price: "",
    quantity: "",
    reorderLevel: ""
};

function Products() {
    const { isAdmin } = useAuth();

    const [products, setProducts] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // Load products when the page opens
    useEffect(() => {
        fetchProducts();
    }, []);

    // Fetch all products
    const fetchProducts = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/products");
            setProducts(response.data.data || []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load products."
            );
        } finally {
            setLoading(false);
        }
    };

    // Search and filter products
    const filteredProducts = useMemo(() => {
        return products.filter((product) => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                product.name?.toLowerCase().includes(searchText) ||
                product.sku?.toLowerCase().includes(searchText);

            const isLowStock =
                Number(product.quantity) <=
                Number(product.reorderLevel);

            const matchesFilter =
                filter === "all" ||
                (filter === "low" && isLowStock) ||
                (filter === "available" && !isLowStock);

            return matchesSearch && matchesFilter;
        });
    }, [products, search, filter]);

    // Open Add Product modal
    const openAddModal = () => {
        setForm(initialForm);
        setEditingId(null);
        setError("");
        setShowModal(true);
    };

    // Open Edit Product modal
    const openEditModal = (product) => {
        setForm({
            name: product.name || "",
            sku: product.sku || "",
            description: product.description || "",
            category: product.category || "",
            supplier: product.supplier || "",
            price: product.price ?? "",
            quantity: product.quantity ?? "",
            reorderLevel: product.reorderLevel ?? ""
        });

        setEditingId(product._id);
        setError("");
        setShowModal(true);
    };

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Add or Update Product
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");
            setMessage("");

            const productData = {
                ...form,
                price: Number(form.price),
                quantity: Number(form.quantity),
                reorderLevel: Number(form.reorderLevel)
            };

            // Required field validation
            if (
                !productData.name.trim() ||
                !productData.sku.trim() ||
                !productData.category.trim() ||
                !productData.supplier.trim() ||
                form.price === "" ||
                form.quantity === "" ||
                form.reorderLevel === ""
            ) {
                setError("Please fill in all required fields.");
                return;
            }

            // Number validation
            if (
                !Number.isFinite(productData.price) ||
                !Number.isInteger(productData.quantity) ||
                !Number.isInteger(productData.reorderLevel) ||
                productData.price < 0 ||
                productData.quantity < 0 ||
                productData.reorderLevel < 0
            ) {
                setError(
                    "Enter a valid price and non-negative whole numbers for quantity and reorder level."
                );
                return;
            }

            if (editingId) {
                await API.put(
                    `/products/${editingId}`,
                    productData
                );

                setMessage("Product updated successfully.");
            } else {
                await API.post("/products", productData);

                setMessage("Product added successfully.");
            }

            setShowModal(false);
            setForm(initialForm);
            setEditingId(null);

            await fetchProducts();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save product. Please check your data."
            );
        } finally {
            setSaving(false);
        }
    };

    // Delete Product
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (!confirmed) return;

        try {
            setError("");
            setMessage("");

            await API.delete(`/products/${id}`);

            setMessage("Product deleted successfully.");

            await fetchProducts();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete product."
            );
        }
    };

    // Close modal
    const closeModal = () => {
        setShowModal(false);
        setEditingId(null);
        setForm(initialForm);
        setError("");
    };

    return (
        <div className="products-page">

            {/* Page Heading */}
            <div className="products-heading">
                <div>
                    <h1>Products</h1>
                    <p>
                        Manage your inventory products and stock levels.
                    </p>
                </div>

                {/* Only Admin can add products */}
                {isAdmin && (
                    <button
                        className="add-product-btn"
                        onClick={openAddModal}
                    >
                        <Plus size={18} />
                        Add Product
                    </button>
                )}
            </div>

            {/* Success Message */}
            {message && (
                <div className="success-message">
                    {message}
                </div>
            )}

            {/* Error Message */}
            {error && !showModal && (
                <div className="error-message">
                    {error}
                </div>
            )}

            {/* Product Summary */}
            <div className="product-summary">
                <div>
                    <Package size={23} />
                    <span>Total Products</span>
                    <strong>{products.length}</strong>
                </div>

                <div>
                    <Package size={23} />
                    <span>Low Stock Products</span>
                    <strong>
                        {
                            products.filter(
                                (p) =>
                                    Number(p.quantity) <=
                                    Number(p.reorderLevel)
                            ).length
                        }
                    </strong>
                </div>
            </div>

            {/* Search and Filter */}
            <div className="products-toolbar">

                <div className="product-search">
                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="Search by product name or SKU..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <select
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                >
                    <option value="all">All Products</option>
                    <option value="available">Available Stock</option>
                    <option value="low">Low Stock</option>
                </select>

                <button
                    className="refresh-button"
                    onClick={fetchProducts}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {/* Products Table */}
            <div className="products-table-panel">

                <div className="table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>SKU</th>
                                <th>Category</th>
                                <th>Supplier</th>
                                <th>Price</th>
                                <th>Quantity</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td
                                        colSpan="8"
                                        className="empty-message"
                                    >
                                        Loading products...
                                    </td>
                                </tr>
                            ) : filteredProducts.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan="8"
                                        className="empty-message"
                                    >
                                        No products found.
                                    </td>
                                </tr>
                            ) : (
                                filteredProducts.map((product) => {
                                    const isLow =
                                        Number(product.quantity) <=
                                        Number(product.reorderLevel);

                                    return (
                                        <tr key={product._id}>
                                            <td>
                                                <strong>
                                                    {product.name}
                                                </strong>
                                            </td>

                                            <td>{product.sku}</td>
                                            <td>{product.category}</td>
                                            <td>{product.supplier}</td>

                                            <td>
                                                ₹
                                                {Number(
                                                    product.price
                                                ).toLocaleString("en-IN")}
                                            </td>

                                            <td>{product.quantity}</td>

                                            <td>
                                                <span
                                                    className={
                                                        isLow
                                                            ? "status-low"
                                                            : "status-available"
                                                    }
                                                >
                                                    {isLow
                                                        ? "Low Stock"
                                                        : "Available"}
                                                </span>
                                            </td>

                                            {/* Admin Actions / Staff View Only */}
                                            <td>
                                                {isAdmin ? (
                                                    <div className="action-buttons">
                                                        <button
                                                            className="edit-btn"
                                                            title="Edit product"
                                                            onClick={() =>
                                                                openEditModal(product)
                                                            }
                                                        >
                                                            <Pencil size={16} />
                                                        </button>

                                                        <button
                                                            className="delete-btn"
                                                            title="Delete product"
                                                            onClick={() =>
                                                                handleDelete(product._id)
                                                            }
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span className="staff-view-label">
                                                        View Only
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="table-footer">
                    Showing {filteredProducts.length} of {products.length} products
                </div>
            </div>

            {/* Add / Edit Product Modal */}
            {showModal && isAdmin && (
                <div className="modal-overlay">

                    <div className="product-modal">

                        <div className="modal-heading">
                            <div>
                                <h2>
                                    {editingId
                                        ? "Edit Product"
                                        : "Add New Product"}
                                </h2>

                                <p>
                                    Enter the product information below.
                                </p>
                            </div>

                            <button
                                className="close-modal"
                                onClick={closeModal}
                            >
                                <X size={22} />
                            </button>
                        </div>

                        {error && (
                            <div className="error-message">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>

                            <div className="product-form-grid">

                                <label>
                                    Product Name *
                                    <input
                                        name="name"
                                        value={form.name}
                                        onChange={handleChange}
                                        placeholder="Enter product name"
                                        required
                                    />
                                </label>

                                <label>
                                    SKU *
                                    <input
                                        name="sku"
                                        value={form.sku}
                                        onChange={handleChange}
                                        placeholder="Enter unique SKU"
                                        required
                                    />
                                </label>

                                <label>
                                    Category *
                                    <input
                                        name="category"
                                        value={form.category}
                                        onChange={handleChange}
                                        placeholder="e.g. Electronics"
                                        required
                                    />
                                </label>

                                <label>
                                    Supplier *
                                    <input
                                        name="supplier"
                                        value={form.supplier}
                                        onChange={handleChange}
                                        placeholder="Enter supplier"
                                        required
                                    />
                                </label>

                                <label>
                                    Price (₹) *
                                    <input
                                        type="number"
                                        name="price"
                                        value={form.price}
                                        onChange={handleChange}
                                        min="0"
                                        step="0.01"
                                        required
                                    />
                                </label>

                                <label>
                                    Quantity *
                                    <input
                                        type="number"
                                        name="quantity"
                                        value={form.quantity}
                                        onChange={handleChange}
                                        min="0"
                                        step="1"
                                        required
                                    />
                                </label>

                                <label>
                                    Reorder Level *
                                    <input
                                        type="number"
                                        name="reorderLevel"
                                        value={form.reorderLevel}
                                        onChange={handleChange}
                                        min="0"
                                        step="1"
                                        required
                                    />
                                </label>

                                <label className="full-width">
                                    Description

                                    <textarea
                                        name="description"
                                        value={form.description}
                                        onChange={handleChange}
                                        placeholder="Enter product description"
                                        rows="3"
                                    />
                                </label>

                            </div>

                            <div className="modal-actions">

                                <button
                                    type="button"
                                    className="cancel-btn"
                                    onClick={closeModal}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="add-product-btn"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                            ? "Update Product"
                                            : "Save Product"}
                                </button>

                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}

export default Products;
