import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
    LayoutDashboard, Package, Tags, Truck, ArrowLeftRight, History,
    Users, UserCircle, LogOut, Menu, X, Bell, Search
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import useFetch from "../hooks/useFetch";

const links = [
    { to: "/", label: "Dashboard", icon: LayoutDashboard },
    { to: "/products", label: "Products", icon: Package },
    { to: "/categories", label: "Categories", icon: Tags },
    { to: "/suppliers", label: "Suppliers", icon: Truck },
    { to: "/stock", label: "Stock Management", icon: ArrowLeftRight },
    { to: "/transactions", label: "Transactions", icon: History },
    { to: "/users", label: "Staff Accounts", icon: Users, adminOnly: true },
    { to: "/account", label: "My Account", icon: UserCircle }
];

const Layout = () => {
    const { user, isAdmin, logout } = useAuth();
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const navigate = useNavigate();
    const { pathname } = useLocation();

    // Refreshed on every page change so the alert count stays current
    const stats = useFetch("/dashboard/stats", { at: pathname });
    const alerts = (stats.data?.stats.lowStockCount || 0) + (stats.data?.stats.outOfStockCount || 0);

    const search = (e) => {
        e.preventDefault();
        navigate(`/products?search=${encodeURIComponent(query.trim())}`);
        setQuery("");
    };

    return (
        <div className="layout">
            {open && <div className="backdrop" onClick={() => setOpen(false)} />}

            <aside className={`sidebar ${open ? "open" : ""}`}>
                <div className="brand">
                    <Package size={28} />
                    <span>StockPilot</span>
                    <button type="button" className="icon-btn menu-only" onClick={() => setOpen(false)} aria-label="Close menu">
                        <X size={20} />
                    </button>
                </div>

                <nav>
                    {links.filter((l) => !l.adminOnly || isAdmin).map(({ to, label, icon: Icon }) => (
                        <NavLink key={to} to={to} end={to === "/"} onClick={() => setOpen(false)}>
                            <Icon size={19} />
                            <span>{label}</span>
                        </NavLink>
                    ))}
                </nav>

                <button type="button" className="logout" onClick={logout}>
                    <LogOut size={18} /> Logout
                </button>
            </aside>

            <div className="main-area">
                <header className="topbar">
                    <button type="button" className="icon-btn menu-only" onClick={() => setOpen(true)} aria-label="Open menu">
                        <Menu size={22} />
                    </button>

                    <form className="search-box" onSubmit={search} role="search">
                        <Search size={18} />
                        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)}
                            placeholder="Find a product..." aria-label="Find a product" />
                    </form>

                    <Link to="/" className="alerts-link" aria-label={`${alerts} stock alerts`} title="Stock alerts">
                        <Bell size={20} />
                        {alerts > 0 && <span>{alerts}</span>}
                    </Link>

                    <Link to="/account" className="profile">
                        <span className="avatar">{user.name.charAt(0).toUpperCase()}</span>
                        <span className="profile-text">
                            <strong>{user.name}</strong>
                            <small>{user.role === "admin" ? "Administrator" : "Staff"}</small>
                        </span>
                    </Link>
                </header>

                <main>
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;
