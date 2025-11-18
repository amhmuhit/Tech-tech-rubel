
import React, { useState } from 'react';
import { useGlobalState } from '../../hooks/useGlobalState';
import { CreditPackage } from '../../types';
import Modal from '../../components/Modal';
import { CheckCircle } from 'lucide-react';

const BuyCreditsPage: React.FC = () => {
    const { settings, addPaymentRequest } = useGlobalState();
    const [selectedPackage, setSelectedPackage] = useState<CreditPackage | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [trxId, setTrxId] = useState('');

    const openModal = (pkg: CreditPackage) => {
        setSelectedPackage(pkg);
        setIsModalOpen(true);
        setTrxId('');
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedPackage(null);
    };

    const handleSubmit = () => {
        if (!trxId.trim() || !selectedPackage) return;
        addPaymentRequest(selectedPackage, trxId);
        closeModal();
    };

    return (
        <div>
            <h1 className="text-3xl font-bold text-white mb-8">Buy Credits</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {settings.creditPackages.map(pkg => (
                    <div key={pkg.id} className="bg-gray-800 border border-gray-700 rounded-lg p-8 flex flex-col text-center shadow-lg hover:border-primary-500 transition-all duration-300">
                        <h2 className="text-2xl font-semibold text-white">{pkg.name}</h2>
                        <div className="my-6">
                            <span className="text-5xl font-extrabold text-white">{pkg.credits}</span>
                            <span className="text-lg text-gray-400"> credits</span>
                        </div>
                        <p className="text-4xl font-bold text-primary-400 mb-6">৳{pkg.price}</p>
                        <ul className="text-gray-300 space-y-2 mb-8 text-left">
                            <li className="flex items-center"><CheckCircle className="w-5 h-5 mr-2 text-green-500"/> Instant Credit Top-up</li>
                            <li className="flex items-center"><CheckCircle className="w-5 h-5 mr-2 text-green-500"/> Priority Support</li>
                            <li className="flex items-center"><CheckCircle className="w-5 h-5 mr-2 text-green-500"/> High-Quality Generations</li>
                        </ul>
                        <button
                            onClick={() => openModal(pkg)}
                            className="mt-auto w-full py-3 px-4 bg-primary-600 text-white font-semibold rounded-md hover:bg-primary-700 transition duration-200"
                        >
                            Buy Now
                        </button>
                    </div>
                ))}
            </div>

            <Modal isOpen={isModalOpen} onClose={closeModal} title={`Purchase ${selectedPackage?.name}`}>
                <div className="space-y-4">
                    <p>To purchase the <span className="font-bold text-primary-400">{selectedPackage?.name}</span> for <span className="font-bold text-primary-400">৳{selectedPackage?.price}</span>, please follow the instructions below:</p>
                    
                    <div className="bg-gray-700 p-4 rounded-lg text-center">
                        <p className="text-lg">Send money to:</p>
                        <p className="text-2xl font-bold text-white my-2">{settings.paymentDetails.methodName}: {settings.paymentDetails.accountNumber}</p>
                        <p className="text-sm text-gray-400">Or scan the QR code below</p>
                        <img src={settings.paymentDetails.qrCodeUrl} alt="QR Code" className="mx-auto my-4 w-40 h-40 rounded-lg"/>
                    </div>

                    <div>
                        <label htmlFor="trxId" className="block text-sm font-medium text-gray-300 mb-1">Transaction ID (TrxID)</label>
                        <input
                            type="text"
                            id="trxId"
                            value={trxId}
                            onChange={(e) => setTrxId(e.target.value)}
                            className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-2 focus:ring-primary-500 focus:border-primary-500"
                            placeholder="Enter the transaction ID from your payment"
                            required
                        />
                    </div>
                </div>
                <div className="mt-6 flex justify-end">
                     <button
                        onClick={handleSubmit}
                        disabled={!trxId.trim()}
                        className="py-2 px-6 bg-primary-600 text-white font-semibold rounded-md hover:bg-primary-700 disabled:bg-gray-500 disabled:cursor-not-allowed transition duration-200"
                    >
                        Submit for Verification
                    </button>
                </div>
            </Modal>
        </div>
    );
};

export default BuyCreditsPage;
