import { useAuth } from "../context/AuthContext";
import { Bell, Search, UserCircle } from "lucide-react";

function Header() {
    const { user } = useAuth();
    return (
        <header className="header">
            <div className="header-search">
                <Search size={19} />
                <input
                    type="text"
                    placeholder="Search anything..."
                />
            </div>

            <div className="header-profile">
                <button className="notification-button">
                    <Bell size={20} />
                </button>

                <div className="profile-info">
                    <UserCircle size={30} />
                    <div>
                       {user?.role && (
    <span className={`header-role-badge ${user.role}`}>
        {user.role.toUpperCase()}
    </span>
)}
<strong>{user?.name ?? "Admin User"}</strong>
<small>{user?.role ?? "Administrator"}</small>
                    </div>
                </div>
            </div>
        </header>
    );
}

export default Header;