
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Warehouse from "./pages/Warehouse";
import Shuttle from "./pages/Shuttle";
import Users from "./pages/Users";

function HomeRedirect() {
    const { user } = useAuth();

    if (user?.role === "TECHNICIAN") {
        return <Navigate to="/warehouse" replace />;
    }

    return <Navigate to="/dashboard" replace />;
}

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    {/* Public route */}
                    <Route path="/login" element={<Login />} />

                    {/* All authenticated users */}
                    <Route element={<ProtectedRoute />}>
                        <Route element={<Layout />}>
                            <Route index element={<HomeRedirect />} />

                            {/* Admin and Auditor */}
                            <Route element={<ProtectedRoute allowedRoles={["ADMIN", "AUDITOR"]} />}>
                                <Route path="/dashboard" element={<Dashboard />} />
                            </Route>

                            {/* All authenticated roles */}
                            <Route path="/warehouse" element={<Warehouse />} />
                            <Route path="/shuttle" element={<Shuttle />} />

                            {/* Admin only */}
                            <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
                                <Route path="/users" element={<Users />} />
                            </Route>
                        </Route>
                    </Route>

                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
