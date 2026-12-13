
import { NavLink, useNavigate } from "react-router-dom";

import {
    LayoutDashboard,
    Package,
    Tags,
    Truck,
    ArrowLeftRight,
    History,
    LogOut
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const Sidebar = () => {
    const { user, logout, isAdmin } = useAuth();
    const navigate = useNavigate();

    const menuItems = [
        {
            name: "Dashboard",
            path: "/",
            icon: LayoutDashboard
        },
        {
            name: "Products",
            path: "/products",
            icon: Package
        },
        {
            name: "Categories",
            path: "/categories",
            icon: Tags
        },
        {
            name: "Suppliers",
            path: "/suppliers",
            icon: Truck
        },
        {
            name: "Stock Management",
            path: "/stock",
            icon: ArrowLeftRight
        },
        {
            name: "Transactions",
            path: "/transactions",
            icon: History
        }
    ];

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    return (
        <aside className="sp-sidebar">

            <div className="sp-sidebar-brand">
                <Package size={28} />
                <h2>StockPilot</h2>
            </div>

            <p className="sp-menu-label">MAIN MENU</p>

            <nav className="sp-sidebar-nav">
                {menuItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.path === "/"}
                            className={({ isActive }) =>
                                isActive
                                    ? "sp-sidebar-link active"
                                    : "sp-sidebar-link"
                            }
                        >
                            <Icon size={19} />
                            <span>{item.name}</span>
                        </NavLink>
                    );
                })}
            </nav>

            <div className="sp-sidebar-bottom">

                <div className="sp-user-info">
                    <div className="sp-user-avatar">
                        {user?.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                    <div>
                        <strong>{user?.name || "User"}</strong>
                        <span>{user?.role || "User"}</span>
                    </div>
                </div>

                {isAdmin && (
                    <p className="sp-admin-label">
                        Administrator Account
                    </p>
                )}

                <button
                    className="sp-logout-button"
                    onClick={handleLogout}
                >
                    <LogOut size={18} />
                    Logout
                </button>

            </div>

        </aside>
    );
};

export default Sidebar;
