import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus, Pencil, Trash2, Package } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import useFetch from "../hooks/useFetch";
import API, { errorMessage } from "../services/api";
import { money, stockStatus } from "../utils/format";
import { Alert, ConfirmDialog, Empty, Modal, PageHeader, Pagination, SearchBox, StatusBadge } from "../components/ui";

const PAGE_SIZE = 10;
const emptyForm = {
    name: "", sku: "", description: "", category: "", supplier: "",
    price: "", quantity: "0", reorderLevel: "10"
};

const ProductForm = ({ product, categories, suppliers, onClose, onSaved }) => {
    const [form, setForm] = useState(() => product ? { ...emptyForm, ...product } : emptyForm);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
    const field = (name, label, props) => (
        <label>{label}
            <input name={name} value={form[name]} onChange={change} {...props} />
        </label>
    );

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");

        const { name, sku, description, category, supplier, price, quantity, reorderLevel } = form;
        const body = {
            name, sku, description, category, supplier,
            price: Number(price),
            reorderLevel: Number(reorderLevel),
            ...(!product && { quantity: Number(quantity) })
        };

        try {
            if (product) await API.put(`/products/${product._id}`, body);
            else await API.post("/products", body);
            onSaved(product ? "Product updated" : "Product added");
        } catch (err) {
            setError(errorMessage(err, "Unable to save the product."));
            setSaving(false);
        }
    };

    return (
        <Modal title={product ? "Edit product" : "Add product"} onClose={onClose}>
            <Alert>{error}</Alert>
            <form className="form grid" onSubmit={submit}>
                {field("name", "Product name *", { required: true, maxLength: 100 })}
                {field("sku", "SKU *", { required: true, maxLength: 40 })}
                {field("category", "Category *", { required: true, maxLength: 60, list: "category-options" })}
                {field("supplier", "Supplier", { maxLength: 80, list: "supplier-options" })}
                {field("price", "Price (₹) *", { required: true, type: "number", min: 0, step: "0.01" })}
                {field("reorderLevel", "Reorder level *", { required: true, type: "number", min: 0, step: 1 })}
                {product ? (
                    <p className="hint full">Current stock: <strong>{product.quantity}</strong>. Use Stock Management to change it, so the change is recorded.</p>
                ) : (
                    field("quantity", "Opening quantity *", { required: true, type: "number", min: 0, step: 1 })
                )}
                <label className="full">Description
                    <textarea name="description" value={form.description} onChange={change} rows="3" maxLength={500} />
                </label>

                <datalist id="category-options">{categories.map((c) => <option key={c._id} value={c.name} />)}</datalist>
                <datalist id="supplier-options">{suppliers.map((s) => <option key={s._id} value={s.name} />)}</datalist>

                <div className="form-actions full">
                    <button type="button" className="btn" onClick={onClose}>Cancel</button>
                    <button type="submit" className="btn primary" disabled={saving}>
                        {saving ? "Saving..." : "Save product"}
                    </button>
                </div>
            </form>
        </Modal>
    );
};

function Products() {
    const { isAdmin } = useAuth();
    const toast = useToast();
    const [params, setParams] = useSearchParams();
    const search = params.get("search") || "";
    const status = params.get("status") || "";
    const category = params.get("category") || "";
    const supplier = params.get("supplier") || "";

    const products = useFetch("/products", { search, status, ...(category && { category }), ...(supplier && { supplier }) });
    const categories = useFetch("/categories").data?.data || [];
    const suppliers = useFetch("/suppliers").data?.data || [];

    const [page, setPage] = useState(1);
    const [editing, setEditing] = useState(null); // null = closed, "new" or a product
    const [deleting, setDeleting] = useState(null);

    // Filters live in the address bar, so links and Back work
    const setFilter = (key, value) => {
        const next = new URLSearchParams(params);
        if (value) next.set(key, value);
        else next.delete(key);
        setParams(next, { replace: true });
        setPage(1);
    };

    const list = products.data?.data || [];
    const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    const current = Math.min(page, pages);
    const visible = list.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

    const remove = async () => {
        try {
            await API.delete(`/products/${deleting._id}`);
            toast("Product deleted");
            products.reload();
        } catch (err) {
            toast(errorMessage(err), "error");
        }
    };

    return (
        <>
            <PageHeader title="Products" subtitle="Manage your inventory products" onRefresh={products.reload} loading={products.loading}>
                {isAdmin && (
                    <button type="button" className="btn primary" onClick={() => setEditing("new")}>
                        <Plus size={18} /> Add product
                    </button>
                )}
            </PageHeader>

            <Alert>{products.error}</Alert>

            <div className="toolbar">
                <SearchBox value={search} onChange={(v) => setFilter("search", v)} placeholder="Search by name or SKU..." />
                <select value={category} onChange={(e) => setFilter("category", e.target.value)} aria-label="Category">
                    <option value="">All categories</option>
                    {categories.map((c) => <option key={c._id}>{c.name}</option>)}
                </select>
                <select value={supplier} onChange={(e) => setFilter("supplier", e.target.value)} aria-label="Supplier">
                    <option value="">All suppliers</option>
                    {suppliers.map((s) => <option key={s._id}>{s.name}</option>)}
                </select>
                <select value={status} onChange={(e) => setFilter("status", e.target.value)} aria-label="Stock status">
                    <option value="">Any stock level</option>
                    <option value="in">In stock</option>
                    <option value="low">Low stock</option>
                    <option value="out">Out of stock</option>
                </select>
            </div>

            <section className="card">
                {!products.data ? (
                    <p className="empty">{products.loading ? "Loading products..." : "Products could not be loaded."}</p>
                ) : list.length === 0 ? (
                    <Empty icon={Package} title="No products found">
                        {search || status || category || supplier ? "Try changing the search or filters." : "Add your first product to begin."}
                    </Empty>
                ) : (
                    <>
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Product</th><th>SKU</th><th>Category</th><th>Supplier</th>
                                    <th>Price</th><th>Quantity</th><th>Status</th>{isAdmin && <th>Actions</th>}
                                </tr>
                            </thead>
                            <tbody>
                                {visible.map((p) => (
                                    <tr key={p._id}>
                                        <td data-label="Product"><strong>{p.name}</strong></td>
                                        <td data-label="SKU">{p.sku}</td>
                                        <td data-label="Category">{p.category}</td>
                                        <td data-label="Supplier">{p.supplier || "-"}</td>
                                        <td data-label="Price">{money(p.price)}</td>
                                        <td data-label="Quantity">{p.quantity}</td>
                                        <td data-label="Status"><StatusBadge status={stockStatus(p)} /></td>
                                        {isAdmin && (
                                            <td data-label="Actions">
                                                <button type="button" className="icon-btn" aria-label={`Edit ${p.name}`} title="Edit" onClick={() => setEditing(p)}>
                                                    <Pencil size={16} />
                                                </button>
                                                <button type="button" className="icon-btn danger-text" aria-label={`Delete ${p.name}`} title="Delete" onClick={() => setDeleting(p)}>
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <p className="muted footer-note">Showing {visible.length} of {list.length} products</p>
                        <Pagination page={current} pages={pages} onChange={setPage} />
                    </>
                )}
            </section>

            {editing && (
                <ProductForm
                    product={editing === "new" ? null : editing}
                    categories={categories}
                    suppliers={suppliers}
                    onClose={() => setEditing(null)}
                    onSaved={(message) => { setEditing(null); toast(message); products.reload(); }}
                />
            )}

            {deleting && (
                <ConfirmDialog title="Delete product" onClose={() => setDeleting(null)} onConfirm={remove}
                    message={`Delete "${deleting.name}"? Its transaction history is kept.`} />
            )}
        </>
    );
}

export default Products;
