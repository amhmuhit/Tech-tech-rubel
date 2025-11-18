
import React, { useContext } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { GlobalStateProvider, GlobalStateContext } from './context/GlobalStateContext';
import AuthPage from './pages/auth/AuthPage';
import DashboardLayout from './layouts/DashboardLayout';
import DashboardPage from './pages/dashboard/DashboardPage';
import BuyCreditsPage from './pages/dashboard/BuyCreditsPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagementPage from './pages/admin/UserManagementPage';
import PaymentVerificationPage from './pages/admin/PaymentVerificationPage';
import WebsiteConfigurationPage from './pages/admin/WebsiteConfigurationPage';

const App: React.FC = () => {
    return (
        <GlobalStateProvider>
            <Toaster position="top-center" reverseOrder={false} toastOptions={{
                className: 'dark:bg-gray-800 dark:text-white',
            }}/>
            <AppRoutes />
        </GlobalStateProvider>
    );
};

const AppRoutes: React.FC = () => {
    const { isAuthenticated, currentUser } = useContext(GlobalStateContext);

    const ProtectedRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
        if (!isAuthenticated) {
            return <Navigate to="/" replace />;
        }
        return children;
    };

    const AdminRoute: React.FC<{ children: React.ReactElement }> = ({ children }) => {
        if (!isAuthenticated || currentUser?.role !== 'admin') {
            return <Navigate to="/dashboard" replace />;
        }
        return children;
    };

    return (
        <HashRouter>
            <Routes>
                <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" /> : <AuthPage />} />
                
                <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout><DashboardPage /></DashboardLayout></ProtectedRoute>} />
                <Route path="/buy-credits" element={<ProtectedRoute><DashboardLayout><BuyCreditsPage /></DashboardLayout></ProtectedRoute>} />
                
                <Route path="/admin" element={<AdminRoute><DashboardLayout><AdminDashboard /></DashboardLayout></AdminRoute>} />
                <Route path="/admin/users" element={<AdminRoute><DashboardLayout><UserManagementPage /></DashboardLayout></AdminRoute>} />
                <Route path="/admin/payments" element={<AdminRoute><DashboardLayout><PaymentVerificationPage /></DashboardLayout></AdminRoute>} />
                <Route path="/admin/settings" element={<AdminRoute><DashboardLayout><WebsiteConfigurationPage /></DashboardLayout></AdminRoute>} />
                
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </HashRouter>
    );
};

export default App;
