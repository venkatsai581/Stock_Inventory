import { useState } from "react";
import { Package, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import useFetch from "../hooks/useFetch";
import API, { errorMessage } from "../services/api";
import { Alert } from "../components/ui";

// Public demo accounts, shown so reviewers can try the app. Never list real accounts here.
const DEMO_ACCOUNTS = [
    { role: "Admin", email: "admin@stockpilot.com", password: "Admin123" },
    { role: "Staff", email: "staff@stockpilot.com", password: "Staff123" }
];

const Login = () => {
    const { startSession } = useAuth();
    const status = useFetch("/auth/status");
    const setup = status.data?.setupRequired;

    const [form, setForm] = useState({ name: "", email: "", password: "" });
    const [show, setShow] = useState(false);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const submit = async (e) => {
        e.preventDefault();
        setError("");
        setBusy(true);
        try {
            const { name, email, password } = form;
            const response = await API.post(
                setup ? "/auth/register" : "/auth/login",
                setup ? { name, email, password } : { email, password }
            );
            startSession(response.data);
        } catch (err) {
            setError(errorMessage(err, "Unable to login."));
            setBusy(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-card">
                <div className="login-logo"><Package size={30} /></div>
                <h1>StockPilot</h1>
                <p>{setup ? "Welcome! Create the first administrator account." : "Login to your inventory dashboard"}</p>

                <Alert>{error || status.error}</Alert>

                <form className="form" onSubmit={submit}>
                    {setup && (
                        <label>Your name
                            <input name="name" value={form.name} onChange={change} maxLength={60} autoComplete="name" required />
                        </label>
                    )}

                    <label>Email address
                        <input type="email" name="email" value={form.email} onChange={change} autoComplete="username" required />
                    </label>

                    <label>Password
                        <span className="password-field">
                            <input type={show ? "text" : "password"} name="password" value={form.password} onChange={change}
                                minLength={setup ? 8 : undefined}
                                autoComplete={setup ? "new-password" : "current-password"} required />
                            <button type="button" className="icon-btn" onClick={() => setShow(!show)}
                                aria-label={show ? "Hide password" : "Show password"}>
                                {show ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </span>
                        {setup && <small>At least 8 characters</small>}
                    </label>

                    <button type="submit" className="btn primary block" disabled={busy || status.loading}>
                        {busy ? "Please wait..." : setup ? "Create admin account" : "Login"}
                    </button>
                </form>

                {!setup && !status.loading && (
                    <div className="demo-logins">
                        <p>Demo logins (click to fill)</p>
                        {DEMO_ACCOUNTS.map(({ role, email, password }) => (
                            <button key={role} type="button" className="btn" onClick={() => {
                                setForm({ ...form, email, password });
                                setError("");
                            }}>
                                <strong>{role}</strong>
                                <span>{email} / {password}</span>
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Login;