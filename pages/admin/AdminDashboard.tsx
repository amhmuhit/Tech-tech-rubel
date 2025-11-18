
import React from 'react';
import { useGlobalState } from '../../hooks/useGlobalState';
import { Users, AlertCircle, TrendingUp } from 'lucide-react';

const AdminDashboard: React.FC = () => {
    const { users, payments, settings } = useGlobalState();

    const totalSessionUsers = users.filter(u => u.role === 'user').length;
    const pendingApprovals = payments.filter(p => p.status === 'pending').length;
    const sessionRevenue = payments
        .filter(p => p.status === 'approved')
        .reduce((total, payment) => {
            const pkg = settings.creditPackages.find(p => p.id === payment.packageId);
            return total + (pkg ? pkg.price : 0);
        }, 0);

    const StatCard: React.FC<{ icon: React.ReactNode; title: string; value: string | number; color: string }> = ({ icon, title, value, color }) => (
        <div className="bg-gray-800 rounded-lg p-6 flex items-center shadow-lg">
            <div className={`p-3 rounded-full mr-4 ${color}`}>
                {icon}
            </div>
            <div>
                <p className="text-sm text-gray-400">{title}</p>
                <p className="text-2xl font-bold text-white">{value}</p>
            </div>
        </div>
    );

    return (
        <div>
            <h1 className="text-3xl font-bold text-white mb-8">Admin Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard icon={<Users className="h-6 w-6 text-white"/>} title="Total Session Users" value={totalSessionUsers} color="bg-blue-500"/>
                <StatCard icon={<AlertCircle className="h-6 w-6 text-white"/>} title="Pending Approvals" value={pendingApprovals} color="bg-yellow-500"/>
                <StatCard icon={<TrendingUp className="h-6 w-6 text-white"/>} title="Session Revenue" value={`৳${sessionRevenue.toLocaleString()}`} color="bg-green-500"/>
            </div>
        </div>
    );
};

export default AdminDashboard;
