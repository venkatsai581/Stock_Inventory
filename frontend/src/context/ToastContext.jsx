import { createContext, useCallback, useContext, useState } from "react";

const ToastContext = createContext(null);
let nextId = 0;

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const show = useCallback((message, type = "success") => {
        const id = ++nextId;
        setToasts((list) => [...list, { id, message, type }]);
        setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 4000);
    }, []);

    return (
        <ToastContext.Provider value={show}>
            {children}
            <div className="toasts" role="status" aria-live="polite">
                {toasts.map((t) => (
                    <div key={t.id} className={`toast ${t.type}`}>{t.message}</div>
                ))}
            </div>
        </ToastContext.Provider>
    );
};

// eslint-disable-next-line react/only-export-components
export const useToast = () => useContext(ToastContext);
