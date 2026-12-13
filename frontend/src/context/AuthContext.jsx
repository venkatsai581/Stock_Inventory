import { createContext, useCallback, useContext, useEffect, useState } from "react";
import API, { TOKEN_KEY } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));
    const [offline, setOffline] = useState(false);

    const startSession = useCallback((data) => {
        localStorage.setItem(TOKEN_KEY, data.token);
        setUser(data.user);
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem("stockpilot_user"); // left over from the old version
        setUser(null);
    }, []);

    const restore = useCallback(async () => {
        if (!localStorage.getItem(TOKEN_KEY)) return;
        setLoading(true);
        setOffline(false);
        try {
            // Ask the server who we are; never trust a role saved in the browser
            const response = await API.get("/auth/me");
            setUser(response.data.user);
        } catch (error) {
            if (error.response?.status === 401) logout();
            else setOffline(true);
        } finally {
            setLoading(false);
        }
    }, [logout]);

    useEffect(() => {
        restore();
        window.addEventListener("stockpilot:unauthorized", logout);
        return () => window.removeEventListener("stockpilot:unauthorized", logout);
    }, [restore, logout]);

    const value = {
        user,
        loading,
        offline,
        retry: restore,
        isAdmin: user?.role === "admin",
        startSession,
        logout
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react/only-export-components
export const useAuth = () => useContext(AuthContext);
