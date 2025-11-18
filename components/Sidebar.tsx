
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useGlobalState } from '../hooks/useGlobalState';
import { APP_NAME } from '../config';
import { Home, Image, CreditCard, Users, ShieldCheck, Settings, X, LogOut } from 'lucide-react';

interface SidebarProps {
    sidebarOpen: boolean;
    setSidebarOpen: (open: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ sidebarOpen, setSidebarOpen }) => {
    const { currentUser, logout } = useGlobalState();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };
    
    const commonClasses = "flex items-center px-4 py-3 text-gray-300 hover:bg-gray-700 hover:text-white rounded-md transition duration-150";
    const activeClasses = "bg-primary-600 text-white";

    const navLinkClasses = ({ isActive }: {isActive: boolean}) => isActive ? `${commonClasses} ${activeClasses}` : commonClasses;
    
    const renderNavLinks = () => (
        <>
            <h3 className="px-4 pt-4 pb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">User</h3>
            <div className="space-y-1">
                <NavLink to="/dashboard" className={navLinkClasses}>
                    <Image className="mr-3 h-6 w-6" />
                    Generate Image
                </NavLink>
                <NavLink to="/buy-credits" className={navLinkClasses}>
                    <CreditCard className="mr-3 h-6 w-6" />
                    Buy Credits
                </NavLink>
            </div>
        </>
    );

    const renderAdminLinks = () => (
        currentUser?.role === 'admin' && (
            <>
                <h3 className="px-4 pt-6 pb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">Admin</h3>
                <div className="space-y-1">
                    <NavLink to="/admin" end className={navLinkClasses}>
                        <Home className="mr-3 h-6 w-6" />
                        Admin Dashboard
                    </NavLink>
                    <NavLink to="/admin/users" className={navLinkClasses}>
                        <Users className="mr-3 h-6 w-6" />
                        User Management
                    </NavLink>
                    <NavLink to="/admin/payments" className={navLinkClasses}>
                        <ShieldCheck className="mr-3 h-6 w-6" />
                        Payment Verification
                    </NavLink>
                    <NavLink to="/admin/settings" className={navLinkClasses}>
                        <Settings className="mr-3 h-6 w-6" />
                        Configuration
                    </NavLink>
                </div>
            </>
        )
    );


    return (
        <>
            {/* Mobile sidebar */}
            <div className={`fixed inset-0 flex z-40 lg:hidden ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out`}>
                <div className="fixed inset-0 bg-black bg-opacity-50" onClick={() => setSidebarOpen(false)}></div>
                <div className="relative flex-1 flex flex-col max-w-xs w-full bg-gray-800">
                    <div className="absolute top-0 right-0 -mr-12 pt-2">
                        <button
                            type="button"
                            className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                            onClick={() => setSidebarOpen(false)}
                        >
                            <span className="sr-only">Close sidebar</span>
                            <X className="h-6 w-6 text-white" />
                        </button>
                    </div>
                    <div className="flex-1 h-0 pt-5 pb-4 overflow-y-auto">
                        <div className="flex-shrink-0 flex items-center px-4">
                            <h1 className="text-2xl font-bold text-white">{APP_NAME}</h1>
                        </div>
                        <nav className="mt-5 px-2">{renderNavLinks()}{renderAdminLinks()}</nav>
                    </div>
                </div>
                <div className="flex-shrink-0 w-14"></div>
            </div>

            {/* Desktop sidebar */}
            <div className="hidden lg:flex lg:flex-shrink-0">
                <div className="flex flex-col w-64">
                    <div className="flex flex-col h-0 flex-1 bg-gray-800">
                        <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
                            <div className="flex items-center flex-shrink-0 px-4">
                                <h1 className="text-2xl font-bold text-white">{APP_NAME}</h1>
                            </div>
                            <nav className="mt-5 flex-1 px-2 space-y-1">
                                {renderNavLinks()}
                                {renderAdminLinks()}
                            </nav>
                        </div>
                         <div className="flex-shrink-0 flex bg-gray-900 p-4">
                            <div className="flex-1">
                                <p className="text-sm font-medium text-white">{currentUser?.name}</p>
                                <p className="text-xs text-gray-400">{currentUser?.email}</p>
                            </div>
                            <button onClick={handleLogout} className="p-2 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white transition">
                                <LogOut className="w-5 h-5"/>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default Sidebar;
