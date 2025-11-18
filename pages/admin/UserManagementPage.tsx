
import React, { useState } from 'react';
import { useGlobalState } from '../../hooks/useGlobalState';
import Modal from '../../components/Modal';
import { User } from '../../types';
import { Edit, ToggleLeft, ToggleRight, CheckCircle, XCircle } from 'lucide-react';

const UserManagementPage: React.FC = () => {
    const { users, adminUpdateUserCredits, adminToggleUserBlock } = useGlobalState();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [newCredits, setNewCredits] = useState<number>(0);

    const openCreditModal = (user: User) => {
        setSelectedUser(user);
        setNewCredits(user.credits);
        setIsModalOpen(true);
    };

    const handleCreditUpdate = () => {
        if (selectedUser) {
            adminUpdateUserCredits(selectedUser.id, newCredits);
        }
        setIsModalOpen(false);
    };

    const regularUsers = users.filter(u => u.role === 'user');

    return (
        <div>
            <h1 className="text-3xl font-bold text-white mb-8">User Management</h1>
            <div className="bg-gray-800 rounded-lg shadow overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-700">
                    <thead className="bg-gray-700/50">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Name</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Email</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Credits</th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                            <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-gray-800 divide-y divide-gray-700">
                        {regularUsers.map(user => (
                            <tr key={user.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{user.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{user.email}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{user.credits}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    {user.isBlocked ? (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-900 text-red-300">
                                            <XCircle className="w-4 h-4 mr-1"/> Blocked
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-900 text-green-300">
                                            <CheckCircle className="w-4 h-4 mr-1"/> Active
                                        </span>
                                    )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                    <button onClick={() => openCreditModal(user)} className="p-2 text-blue-400 hover:text-blue-300 rounded-full hover:bg-gray-700"><Edit size={18}/></button>
                                    <button onClick={() => adminToggleUserBlock(user.id)} className={`p-2 rounded-full hover:bg-gray-700 ${user.isBlocked ? 'text-red-400 hover:text-red-300' : 'text-green-400 hover:text-green-300'}`}>
                                        {user.isBlocked ? <ToggleRight size={18}/> : <ToggleLeft size={18}/>}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={`Edit Credits for ${selectedUser?.name}`}>
                <div>
                    <label htmlFor="credits" className="block text-sm font-medium text-gray-300">Credits</label>
                    <input
                        type="number"
                        id="credits"
                        value={newCredits}
                        onChange={(e) => setNewCredits(parseInt(e.target.value, 10))}
                        className="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    />
                </div>
                <div className="mt-4 flex justify-end">
                    <button onClick={handleCreditUpdate} className="py-2 px-4 bg-primary-600 text-white font-semibold rounded-md hover:bg-primary-700">
                        Update Credits
                    </button>
                </div>
            </Modal>
        </div>
    );
};

export default UserManagementPage;
