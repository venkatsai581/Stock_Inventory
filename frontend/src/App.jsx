import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
    Outlet
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import ProtectedRoute from "./components/ProtectedRoute";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Categories from "./pages/Categories";
import Suppliers from "./pages/Suppliers";
import StockManagement from "./pages/StockManagement";
import Transactions from "./pages/Transactions";

// Main application layout
const MainLayout = () => {
    return (
        <div className="sp-app-layout">
            <Sidebar />

            <div className="sp-main-area">
                <Header />

                <main className="sp-page-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

// Application routes
const App = () => {
    return (
        <AuthProvider>
            <BrowserRouter>

                <Routes>

                    {/* Public login page */}
                    <Route
                        path="/login"
                        element={<Login />}
                    />

                    {/* Protected application pages */}
                    <Route
                        element={
                            <ProtectedRoute>
                                <MainLayout />
                            </ProtectedRoute>
                        }
                    >
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/products" element={<Products />} />
                        <Route path="/categories" element={<Categories />} />
                        <Route path="/suppliers" element={<Suppliers />} />
                        <Route path="/stock" element={<StockManagement />} />
                        <Route path="/transactions" element={<Transactions />} />
                    </Route>

                    {/* Unknown routes */}
                    <Route
                        path="*"
                        element={<Navigate to="/" replace />}
                    />

                </Routes>

            </BrowserRouter>
        </AuthProvider>
    );
};

export default App;