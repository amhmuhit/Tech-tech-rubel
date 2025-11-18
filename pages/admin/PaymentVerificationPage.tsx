
import React, { useState } from 'react';
import { useGlobalState } from '../../hooks/useGlobalState';
import { Check, X } from 'lucide-react';

type StatusFilter = 'all' | 'pending' | 'approved' | 'rejected';

const PaymentVerificationPage: React.FC = () => {
    const { payments, approvePayment, rejectPayment } = useGlobalState();
    const [filter, setFilter] = useState<StatusFilter>('pending');

    const filteredPayments = payments.filter(p => filter === 'all' || p.status === filter);

    const getStatusChip = (status: 'pending' | 'approved' | 'rejected') => {
        switch (status) {
            case 'pending':
                return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-900 text-yellow-300">Pending</span>;
            case 'approved':
                return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-900 text-green-300">Approved</span>;
            case 'rejected':
                return <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-900 text-red-300">Rejected</span>;
        }
    };
    
    const FilterButton: React.FC<{status: StatusFilter, label: string}> = ({status, label}) => (
        <button
            onClick={() => setFilter(status)}
            className={`px-4 py-2 text-sm font-medium rounded-md ${filter === status ? 'bg-primary-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
        >
            {label}
        </button>
    )

    return (
        <div>
            <h1 className="text-3xl font-bold text-white mb-4">Payment Verification</h1>
            <div className="flex space-x-2 mb-6">
                <FilterButton status="pending" label="Pending" />
                <FilterButton status="approved" label="Approved" />
                <FilterButton status="rejected" label="Rejected" />
                <FilterButton status="all" label="All" />
            </div>

            <div className="bg-gray-800 rounded-lg shadow overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-700">
                    <thead className="bg-gray-700/50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">User Email</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Package</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">TrxID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-gray-800 divide-y divide-gray-700">
                        {filteredPayments.map(payment => (
                            <tr key={payment.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{payment.userEmail}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-white">{payment.packageName}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300 font-mono">{payment.trxId}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{new Date(payment.createdAt).toLocaleString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap">{getStatusChip(payment.status)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    {payment.status === 'pending' && (
                                        <div className="space-x-2">
                                            <button onClick={() => approvePayment(payment.id)} className="p-2 text-green-400 hover:text-green-300 rounded-full hover:bg-gray-700"><Check size={18}/></button>
                                            <button onClick={() => rejectPayment(payment.id)} className="p-2 text-red-400 hover:text-red-300 rounded-full hover:bg-gray-700"><X size={18}/></button>
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                 {filteredPayments.length === 0 && <p className="text-center text-gray-400 py-8">No payments match this filter.</p>}
            </div>
        </div>
    );
};

export default PaymentVerificationPage;
