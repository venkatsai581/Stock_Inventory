import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Products from "./pages/Products";
import Directory from "./pages/Directory";
import StockManagement from "./pages/StockManagement";
import Transactions from "./pages/Transactions";
import Users from "./pages/Users";
import Account from "./pages/Account";

// The dashboard carries the chart library, so it is loaded separately
const Dashboard = lazy(() => import("./pages/Dashboard"));

const AppRoutes = () => {
    const { user, loading, offline, retry, isAdmin } = useAuth();

    if (loading) return <div className="splash">Loading StockPilot...</div>;

    if (offline) {
        return (
            <div className="splash">
                <p>Cannot reach the server.</p>
                <button type="button" className="btn primary" onClick={retry}>Try again</button>
            </div>
        );
    }

    if (!user) {
        return (
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        );
    }

    return (
        <Routes>
            <Route element={<Layout />}>
                <Route path="/" element={
                    <Suspense fallback={<p className="empty">Loading dashboard...</p>}><Dashboard /></Suspense>
                } />
                <Route path="/products" element={<Products />} />
                <Route path="/categories" element={<Directory key="categories" kind="categories" />} />
                <Route path="/suppliers" element={<Directory key="suppliers" kind="suppliers" />} />
                <Route path="/stock" element={<StockManagement />} />
                <Route path="/transactions" element={<Transactions />} />
                {isAdmin && <Route path="/users" element={<Users />} />}
                <Route path="/account" element={<Account />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
};

const App = () => (
    <BrowserRouter>
        <AuthProvider>
            <ToastProvider>
                <AppRoutes />
            </ToastProvider>
        </AuthProvider>
    </BrowserRouter>
);

export default App;
