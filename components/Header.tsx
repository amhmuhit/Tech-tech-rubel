
import React from 'react';
import { useGlobalState } from '../hooks/useGlobalState';
import { useNavigate } from 'react-router-dom';
import { CreditCard, LogOut, Menu } from 'lucide-react';

interface HeaderProps {
    setSidebarOpen: (open: boolean) => void;
}

const Header: React.FC<HeaderProps> = ({ setSidebarOpen }) => {
    const { currentUser, logout } = useGlobalState();
    const navigate = useNavigate();

    return (
        <header className="sticky top-0 z-30 bg-gray-900/75 backdrop-blur-lg border-b border-gray-700">
            <div className="px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16 -mb-px">
                    <div className="flex items-center">
                         <button
                            className="text-gray-400 hover:text-gray-200 lg:hidden"
                            onClick={() => setSidebarOpen(true)}
                        >
                            <span className="sr-only">Open sidebar</span>
                            <Menu className="w-6 h-6" />
                        </button>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center bg-gray-800 rounded-full px-4 py-2 text-sm font-medium text-white">
                            <CreditCard className="w-4 h-4 mr-2 text-primary-400" />
                            <span>Credits: {currentUser?.credits}</span>
                        </div>
                        <button 
                            onClick={() => navigate('/buy-credits')}
                            className="px-4 py-2 text-sm font-semibold text-white bg-primary-600 rounded-full hover:bg-primary-700 transition duration-150"
                        >
                            Buy Credits
                        </button>
                        <button onClick={logout} className="p-2 rounded-full text-gray-400 hover:bg-gray-800 hover:text-white transition duration-150">
                            <LogOut className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
