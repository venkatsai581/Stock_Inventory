
import { createContext, useContext, useState } from "react";
import API from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(
        localStorage.getItem("stockpilot_token")
    );

    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem("stockpilot_user");

        try {
            return savedUser ? JSON.parse(savedUser) : null;
        } catch {
            return null;
        }
    });

    const login = async (email, password) => {
        const response = await API.post("/auth/login", {
            email,
            password
        });

        const loginToken = response.data.token;
        const loginUser = response.data.user;

        localStorage.setItem("stockpilot_token", loginToken);
        localStorage.setItem("stockpilot_user", JSON.stringify(loginUser));

        setToken(loginToken);
        setUser(loginUser);

        return loginUser;
    };

    const logout = () => {
        localStorage.removeItem("stockpilot_token");
        localStorage.removeItem("stockpilot_user");

        setToken(null);
        setUser(null);
    };

    const isAdmin = user?.role === "admin";
    const isStaff = user?.role === "staff";

    return (
        <AuthContext.Provider
            value={{
                token,
                user,
                isAuthenticated: Boolean(token && user),
                isAdmin,
                isStaff,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
