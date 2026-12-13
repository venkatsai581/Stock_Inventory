import { useState } from "react";
import { Link } from "react-router-dom";
import { Tags, Truck, Plus, Pencil, Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import useFetch from "../hooks/useFetch";
import API, { errorMessage } from "../services/api";
import { count, money } from "../utils/format";
import { Alert, ConfirmDialog, Empty, Modal, PageHeader, SearchBox } from "../components/ui";

// Categories and Suppliers share one page; only these settings differ
const KINDS = {
    categories: {
        title: "Categories", one: "category", filter: "category", icon: Tags,
        subtitle: "Organize products into categories",
        fields: [["description", "Description"]]
    },
    suppliers: {
        title: "Suppliers", one: "supplier", filter: "supplier", icon: Truck,
        subtitle: "Supplier contacts and the stock they provide",
        fields: [["contactPerson", "Contact person"], ["phone", "Phone", "tel"], ["email", "Email", "email"], ["address", "Address"]]
    }
};

const EntryForm = ({ kind, entry, onClose, onSaved }) => {
    const { one, fields } = KINDS[kind];
    const all = [["name", "Name *"], ...fields];
    const [form, setForm] = useState(() => Object.fromEntries(all.map(([key]) => [key, entry?.[key] || ""])));
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (entry) await API.put(`/${kind}/${entry._id}`, form);
            else await API.post(`/${kind}`, form);
            onSaved("Saved");
        } catch (err) {
            setError(errorMessage(err));
            setSaving(false);
        }
    };

    return (
        <Modal title={`${entry ? "Edit" : "Add"} ${one}`} onClose={onClose}>
            <Alert>{error}</Alert>
            <form className="form" onSubmit={submit}>
                {all.map(([key, label, type = "text"]) => (
                    <label key={key}>{label}
                        <input type={type} value={form[key]} required={key === "name"}
                            onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
                    </label>
                ))}
                <div className="form-actions">
                    <button type="button" className="btn" onClick={onClose}>Cancel</button>
                    <button type="submit" className="btn primary" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
                </div>
            </form>
        </Modal>
    );
};

const Directory = ({ kind }) => {
    const { title, one, filter, subtitle, icon: Icon, fields } = KINDS[kind];
    const { isAdmin } = useAuth();
    const toast = useToast();
    const { data, error, loading, reload } = useFetch(`/${kind}`);
    const [search, setSearch] = useState("");
    const [editing, setEditing] = useState(null);
    const [deleting, setDeleting] = useState(null);

    const entries = (data?.data || []).filter((e) => e.name.toLowerCase().includes(search.toLowerCase()));

    const remove = async () => {
        try {
            await API.delete(`/${kind}/${deleting._id}`);
            toast("Deleted");
            reload();
        } catch (err) {
            toast(errorMessage(err), "error");
        }
    };

    return (
        <>
            <PageHeader title={title} subtitle={subtitle} onRefresh={reload} loading={loading}>
                {isAdmin && (
                    <button type="button" className="btn primary" onClick={() => setEditing("new")}>
                        <Plus size={18} /> Add {one}
                    </button>
                )}
            </PageHeader>
            <Alert>{error}</Alert>

            <div className="toolbar">
                <SearchBox value={search} onChange={setSearch} placeholder={`Search ${kind}...`} />
            </div>

            {!data ? (
                <p className="empty">{loading ? "Loading..." : "Could not be loaded."}</p>
            ) : entries.length === 0 ? (
                <Empty icon={Icon} title={`No ${kind} found`} />
            ) : (
                <div className="cards">
                    {entries.map((entry) => (
                        <article className="card" key={entry._id}>
                            <div className="card-heading">
                                <h2><Icon size={18} /> {entry.name}</h2>
                                {isAdmin && (
                                    <div>
                                        <button type="button" className="icon-btn" aria-label={`Edit ${entry.name}`} onClick={() => setEditing(entry)}><Pencil size={16} /></button>
                                        <button type="button" className="icon-btn danger-text" aria-label={`Delete ${entry.name}`} onClick={() => setDeleting(entry)}><Trash2 size={16} /></button>
                                    </div>
                                )}
                            </div>

                            {fields.map(([key, label]) => entry[key] && (
                                <p key={key} className="detail"><span>{label}:</span> {entry[key]}</p>
                            ))}

                            <dl className="metrics">
                                <div><dt>Products</dt><dd>{count(entry.products)}</dd></div>
                                <div><dt>Units</dt><dd>{count(entry.units)}</dd></div>
                                <div><dt>Value</dt><dd>{money(entry.value)}</dd></div>
                            </dl>

                            <Link to={`/products?${filter}=${encodeURIComponent(entry.name)}`}>View products</Link>
                        </article>
                    ))}
                </div>
            )}

            {editing && (
                <EntryForm kind={kind} entry={editing === "new" ? null : editing} onClose={() => setEditing(null)}
                    onSaved={(message) => { setEditing(null); toast(message); reload(); }} />
            )}
            {deleting && (
                <ConfirmDialog title={`Delete ${one}`} message={`Delete "${deleting.name}"?`}
                    onClose={() => setDeleting(null)} onConfirm={remove} />
            )}
        </>
    );
};

export default Directory;
