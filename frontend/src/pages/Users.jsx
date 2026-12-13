import { useState } from "react";
import { UserPlus } from "lucide-react";
import { useToast } from "../context/ToastContext";
import useFetch from "../hooks/useFetch";
import API, { errorMessage } from "../services/api";
import { Alert, ConfirmDialog, Modal, PageHeader } from "../components/ui";

// Used both to add a staff member and to reset a password
const StaffForm = ({ staff, onClose, onSaved }) => {
    const [form, setForm] = useState({ name: "", email: "", password: "" });
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);
    const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (staff) await API.patch(`/users/${staff.id}`, { password: form.password });
            else await API.post("/users", form);
            onSaved(staff ? "Password reset" : "Staff account created");
        } catch (err) {
            setError(errorMessage(err));
            setSaving(false);
        }
    };

    return (
        <Modal title={staff ? `Reset password for ${staff.name}` : "Add staff member"} onClose={onClose}>
            <Alert>{error}</Alert>
            <form className="form" onSubmit={submit}>
                {!staff && (
                    <>
                        <label>Name<input name="name" value={form.name} onChange={change} maxLength={60} required /></label>
                        <label>Email<input type="email" name="email" value={form.email} onChange={change} required autoComplete="off" /></label>
                    </>
                )}
                <label>{staff ? "New password" : "Temporary password"}
                    <input type="password" name="password" value={form.password} onChange={change} minLength={8} required autoComplete="new-password" />
                    <small>At least 8 characters</small>
                </label>
                <div className="form-actions">
                    <button type="button" className="btn" onClick={onClose}>Cancel</button>
                    <button type="submit" className="btn primary" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
                </div>
            </form>
        </Modal>
    );
};

function Users() {
    const toast = useToast();
    const { data, error, loading, reload } = useFetch("/users");
    const [form, setForm] = useState(null); // "new" or a staff member
    const [toggling, setToggling] = useState(null);

    const toggle = async () => {
        try {
            await API.patch(`/users/${toggling.id}`, { isActive: !toggling.isActive });
            toast(toggling.isActive ? "Account disabled" : "Account enabled");
            reload();
        } catch (err) {
            toast(errorMessage(err), "error");
        }
    };

    return (
        <>
            <PageHeader title="Staff Accounts" subtitle="Control who can use the system" onRefresh={reload} loading={loading}>
                <button type="button" className="btn primary" onClick={() => setForm("new")}>
                    <UserPlus size={18} /> Add staff
                </button>
            </PageHeader>
            <Alert>{error}</Alert>

            <section className="card">
                <table className="table">
                    <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>
                        {(data?.data || []).map((u) => (
                            <tr key={u.id}>
                                <td data-label="Name"><strong>{u.name}</strong></td>
                                <td data-label="Email">{u.email}</td>
                                <td data-label="Role">{u.role === "admin" ? "Admin" : "Staff"}</td>
                                <td data-label="Status"><span className={`badge ${u.isActive ? "in" : "out"}`}>{u.isActive ? "Active" : "Disabled"}</span></td>
                                <td data-label="Actions">
                                    {u.role === "staff" ? (
                                        <div className="row-actions">
                                            <button type="button" className="btn small" onClick={() => setForm(u)}>Reset password</button>
                                            <button type="button" className="btn small" onClick={() => setToggling(u)}>{u.isActive ? "Disable" : "Enable"}</button>
                                        </div>
                                    ) : "-"}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </section>

            {form && (
                <StaffForm staff={form === "new" ? null : form} onClose={() => setForm(null)}
                    onSaved={(message) => { setForm(null); toast(message); reload(); }} />
            )}
            {toggling && (
                <ConfirmDialog title={`${toggling.isActive ? "Disable" : "Enable"} account`}
                    confirmLabel={toggling.isActive ? "Disable" : "Enable"}
                    message={toggling.isActive ? `${toggling.name} will be signed out and unable to login.` : `${toggling.name} will be able to login again.`}
                    onClose={() => setToggling(null)} onConfirm={toggle} />
            )}
        </>
    );
}

export default Users;
