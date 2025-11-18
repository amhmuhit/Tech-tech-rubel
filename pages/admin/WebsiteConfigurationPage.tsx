import React, { useState, useRef } from 'react';
import { useGlobalState } from '../../hooks/useGlobalState';
import { CreditPackage } from '../../types';
import Modal from '../../components/Modal';
import toast from 'react-hot-toast';
import { Edit, Trash2, PlusCircle, Upload } from 'lucide-react';

const WebsiteConfigurationPage: React.FC = () => {
    const { settings, adminUpdatePaymentDetails, adminUpdateQrCode, adminAddPackage, adminUpdatePackage, adminDeletePackage } = useGlobalState();

    // Payment Settings State
    const [paymentMethod, setPaymentMethod] = useState(settings.paymentDetails.methodName);
    const [accountNumber, setAccountNumber] = useState(settings.paymentDetails.accountNumber);
    const qrCodeInputRef = useRef<HTMLInputElement>(null);

    // Credit Packages State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentPackage, setCurrentPackage] = useState<Omit<CreditPackage, 'id'> & { id?: string }>({ name: '', credits: 0, price: 0 });

    const handlePaymentSave = () => {
        adminUpdatePaymentDetails({ methodName: paymentMethod, accountNumber: accountNumber });
    };

    const handleQrUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                adminUpdateQrCode(reader.result as string);
            };
            reader.onerror = () => {
                toast.error("Failed to read file.");
            };
            reader.readAsDataURL(file);
        }
    };
    
    const openAddModal = () => {
        setIsEditing(false);
        setCurrentPackage({ name: '', credits: 100, price: 50 });
        setIsModalOpen(true);
    };

    const openEditModal = (pkg: CreditPackage) => {
        setIsEditing(true);
        setCurrentPackage(pkg);
        setIsModalOpen(true);
    };

    const handlePackageSave = () => {
        if (!currentPackage.name || currentPackage.credits <= 0 || currentPackage.price <= 0) {
            toast.error("Please fill all fields with valid values.");
            return;
        }
        if (isEditing && currentPackage.id) {
            adminUpdatePackage(currentPackage as CreditPackage);
        } else {
            adminAddPackage(currentPackage);
        }
        setIsModalOpen(false);
    };


    return (
        <div>
            <h1 className="text-3xl font-bold text-white mb-8">Website Configuration</h1>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Payment Settings */}
                <div className="bg-gray-800 rounded-lg shadow p-6 space-y-4 h-fit">
                    <h2 className="text-xl font-bold text-white">Payment Settings</h2>
                    <div>
                        <label htmlFor="paymentMethod" className="block text-sm font-medium text-gray-300">Payment Method Name</label>
                        <input type="text" id="paymentMethod" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="mt-1 w-full bg-gray-700 text-white border-gray-600 rounded-md p-2"/>
                    </div>
                    <div>
                        <label htmlFor="accountNumber" className="block text-sm font-medium text-gray-300">Account Number</label>
                        <input type="text" id="accountNumber" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} className="mt-1 w-full bg-gray-700 text-white border-gray-600 rounded-md p-2"/>
                    </div>
                     <button onClick={handlePaymentSave} className="w-full py-2 px-4 bg-primary-600 text-white font-semibold rounded-md hover:bg-primary-700">Save Payment Details</button>
                    
                    <div className="pt-4">
                        <h3 className="text-lg font-semibold text-white">QR Code</h3>
                        <img src={settings.paymentDetails.qrCodeUrl} alt="Current QR Code" className="mt-2 w-32 h-32 rounded-md bg-white p-1" />
                        <input type="file" ref={qrCodeInputRef} onChange={handleQrUpload} accept="image/*" className="hidden"/>
                        <button onClick={() => qrCodeInputRef.current?.click()} className="mt-2 w-full flex items-center justify-center py-2 px-4 bg-gray-600 text-white font-semibold rounded-md hover:bg-gray-500">
                           <Upload className="w-4 h-4 mr-2" /> Upload New QR
                        </button>
                    </div>
                </div>

                {/* Credit Packages */}
                <div className="bg-gray-800 rounded-lg shadow p-6">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold text-white">Credit Packages</h2>
                        <button onClick={openAddModal} className="flex items-center py-2 px-3 bg-green-600 text-white font-semibold rounded-md hover:bg-green-700">
                            <PlusCircle size={18} className="mr-2"/> Add Package
                        </button>
                    </div>
                    <div className="space-y-3">
                        {settings.creditPackages.map(pkg => (
                            <div key={pkg.id} className="bg-gray-700/50 p-3 rounded-md flex justify-between items-center">
                                <div>
                                    <p className="font-semibold text-white">{pkg.name}</p>
                                    <p className="text-sm text-gray-300">{pkg.credits} Credits for ৳{pkg.price}</p>
                                </div>
                                <div className="space-x-2">
                                    <button onClick={() => openEditModal(pkg)} className="p-2 text-blue-400 hover:text-blue-300 rounded-full hover:bg-gray-700"><Edit size={18}/></button>
                                    <button onClick={() => adminDeletePackage(pkg.id)} className="p-2 text-red-400 hover:text-red-300 rounded-full hover:bg-gray-700"><Trash2 size={18}/></button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Package Modal */}
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={isEditing ? 'Edit Package' : 'Add New Package'}>
                <div className="space-y-4">
                    <div>
                        <label htmlFor="pkgName" className="block text-sm font-medium text-gray-300">Package Name</label>
                        <input type="text" id="pkgName" value={currentPackage.name} onChange={(e) => setCurrentPackage({...currentPackage, name: e.target.value})} className="mt-1 w-full bg-gray-700 text-white border-gray-600 rounded-md p-2"/>
                    </div>
                     <div>
                        <label htmlFor="pkgCredits" className="block text-sm font-medium text-gray-300">Credits</label>
                        <input type="number" id="pkgCredits" value={currentPackage.credits} onChange={(e) => setCurrentPackage({...currentPackage, credits: parseInt(e.target.value) || 0})} className="mt-1 w-full bg-gray-700 text-white border-gray-600 rounded-md p-2"/>
                    </div>
                     <div>
                        <label htmlFor="pkgPrice" className="block text-sm font-medium text-gray-300">Price (৳)</label>
                        <input type="number" id="pkgPrice" value={currentPackage.price} onChange={(e) => setCurrentPackage({...currentPackage, price: parseInt(e.target.value) || 0})} className="mt-1 w-full bg-gray-700 text-white border-gray-600 rounded-md p-2"/>
                    </div>
                </div>
                <div className="mt-6 flex justify-end">
                    <button onClick={handlePackageSave} className="py-2 px-6 bg-primary-600 text-white font-semibold rounded-md hover:bg-primary-700">
                        {isEditing ? 'Update Package' : 'Save Package'}
                    </button>
                </div>
            </Modal>
        </div>
    );
};

export default WebsiteConfigurationPage;
