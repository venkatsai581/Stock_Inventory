import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import API, { errorMessage } from "../services/api";
import { Alert, PageHeader } from "../components/ui";

const blank = { currentPassword: "", newPassword: "", confirm: "" };

function Account() {
    const { user, startSession } = useAuth();
    const toast = useToast();
    const [form, setForm] = useState(blank);
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        setError("");
        if (form.newPassword !== form.confirm) return setError("The new passwords do not match.");

        setSaving(true);
        try {
            const { currentPassword, newPassword } = form;
            const response = await API.put("/auth/password", { currentPassword, newPassword });
            startSession(response.data);
            setForm(blank);
            toast("Password changed");
        } catch (err) {
            setError(errorMessage(err));
        }
        setSaving(false);
    };

    const field = (key, label, autoComplete) => (
        <label>{label}
            <input type="password" value={form[key]} required autoComplete={autoComplete}
                minLength={key === "currentPassword" ? undefined : 8}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
        </label>
    );

    return (
        <>
            <PageHeader title="My Account" subtitle={`${user.name} (${user.email})`} />
            <section className="card narrow">
                <h2>Change password</h2>
                <Alert>{error}</Alert>
                <form className="form" onSubmit={submit}>
                    {field("currentPassword", "Current password", "current-password")}
                    {field("newPassword", "New password (8+ characters)", "new-password")}
                    {field("confirm", "Confirm new password", "new-password")}
                    <button type="submit" className="btn primary" disabled={saving}>{saving ? "Saving..." : "Change password"}</button>
                </form>
            </section>
        </>
    );
}

export default Account;
