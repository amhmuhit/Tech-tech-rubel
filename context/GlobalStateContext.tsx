
import React, { createContext, useState, ReactNode } from 'react';
import { User, Settings, PaymentRequest, CreditPackage } from '../types';
import { ADMIN_EMAIL, ADMIN_PASSWORD } from '../config';
import toast from 'react-hot-toast';

interface GlobalState {
  currentUser: User | null;
  isAuthenticated: boolean;
  users: User[];
  payments: PaymentRequest[];
  settings: Settings;
  login: (email: string, pass: string) => boolean;
  signup: (name: string, email: string, pass: string) => boolean;
  logout: () => void;
  deductCredit: (amount: number) => boolean;
  addPaymentRequest: (pkg: CreditPackage, trxId: string) => void;
  approvePayment: (paymentId: string) => void;
  rejectPayment: (paymentId: string) => void;
  adminUpdateUserCredits: (userId: string, newCreditValue: number) => void;
  adminToggleUserBlock: (userId: string) => void;
  adminUpdatePaymentDetails: (details: { methodName: string; accountNumber: string; }) => void;
  adminUpdateQrCode: (dataUrl: string) => void;
  adminAddPackage: (pkg: Omit<CreditPackage, 'id'>) => void;
  adminUpdatePackage: (pkg: CreditPackage) => void;
  adminDeletePackage: (pkgId: string) => void;
}

const defaultState: GlobalState = {
    currentUser: null,
    isAuthenticated: false,
    users: [
        { id: 'admin-user', name: 'Admin', email: ADMIN_EMAIL, credits: 9999, role: 'admin', isBlocked: false, password: ADMIN_PASSWORD },
    ],
    payments: [],
    settings: {
        paymentDetails: {
            methodName: 'Bkash/Nagad',
            accountNumber: '01700000000',
            qrCodeUrl: 'https://picsum.photos/200'
        },
        creditPackages: [
            { id: 'pkg1', name: 'Starter Pack', credits: 100, price: 50 },
            { id: 'pkg2', name: 'Pro Pack', credits: 500, price: 200 }
        ]
    },
    login: () => false,
    signup: () => false,
    logout: () => {},
    deductCredit: () => false,
    addPaymentRequest: () => {},
    approvePayment: () => {},
    rejectPayment: () => {},
    adminUpdateUserCredits: () => {},
    adminToggleUserBlock: () => {},
    adminUpdatePaymentDetails: () => {},
    adminUpdateQrCode: () => {},
    adminAddPackage: () => {},
    adminUpdatePackage: () => {},
    adminDeletePackage: () => {},
};

export const GlobalStateContext = createContext<GlobalState>(defaultState);

export const GlobalStateProvider: React.FC<{children: ReactNode}> = ({ children }) => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
    const [users, setUsers] = useState<User[]>(defaultState.users);
    const [payments, setPayments] = useState<PaymentRequest[]>(defaultState.payments);
    const [settings, setSettings] = useState<Settings>(defaultState.settings);

    const login = (email: string, pass: string): boolean => {
        const user = users.find(u => u.email === email && u.password === pass);
        if (user) {
            if (user.isBlocked) {
                toast.error("Your account has been blocked.");
                return false;
            }
            setCurrentUser(user);
            setIsAuthenticated(true);
            toast.success(`Welcome back, ${user.name}!`);
            return true;
        }
        toast.error("Invalid email or password.");
        return false;
    };

    const signup = (name: string, email: string, pass: string): boolean => {
        if (users.some(u => u.email === email)) {
            toast.error("An account with this email already exists.");
            return false;
        }
        const newUser: User = {
            id: `user-${Date.now()}`,
            name,
            email,
            password: pass,
            credits: 10,
            role: 'user',
            isBlocked: false,
        };
        setUsers(prev => [...prev, newUser]);
        setCurrentUser(newUser);
        setIsAuthenticated(true);
        toast.success(`Welcome, ${name}! You have 10 free credits.`);
        return true;
    };
    
    const logout = () => {
        setCurrentUser(null);
        setIsAuthenticated(false);
        toast.success("Logged out successfully.");
    };

    const deductCredit = (amount: number): boolean => {
        if (!currentUser || currentUser.credits < amount) {
            toast.error("Not enough credits.");
            return false;
        }
        const updatedUser = { ...currentUser, credits: currentUser.credits - amount };
        setCurrentUser(updatedUser);
        setUsers(prevUsers => prevUsers.map(u => u.id === currentUser.id ? updatedUser : u));
        return true;
    };

    const addPaymentRequest = (pkg: CreditPackage, trxId: string) => {
        if (!currentUser) return;
        const newRequest: PaymentRequest = {
            id: `payment-${Date.now()}`,
            userId: currentUser.id,
            userEmail: currentUser.email,
            packageId: pkg.id,
            packageName: pkg.name,
            trxId,
            status: 'pending',
            createdAt: new Date().toISOString(),
        };
        setPayments(prev => [newRequest, ...prev]);
        toast.success("Payment request submitted! Please wait for admin approval.");
    };

    const approvePayment = (paymentId: string) => {
        const payment = payments.find(p => p.id === paymentId);
        if (!payment) return;

        const user = users.find(u => u.id === payment.userId);
        const pkg = settings.creditPackages.find(p => p.id === payment.packageId);
        if (!user || !pkg) return;

        setUsers(prevUsers => prevUsers.map(u => u.id === user.id ? { ...u, credits: u.credits + pkg.credits } : u));
        setPayments(prevPayments => prevPayments.map(p => p.id === paymentId ? { ...p, status: 'approved' } : p));
        if (currentUser?.id === user.id) {
            setCurrentUser(prev => prev ? { ...prev, credits: prev.credits + pkg.credits } : null);
        }
        toast.success(`Payment approved. ${pkg.credits} credits added to ${user.email}.`);
    };

    const rejectPayment = (paymentId: string) => {
        setPayments(prevPayments => prevPayments.map(p => p.id === paymentId ? { ...p, status: 'rejected' } : p));
        toast.error("Payment request rejected.");
    };
    
    const adminUpdateUserCredits = (userId: string, newCreditValue: number) => {
        setUsers(prev => prev.map(u => u.id === userId ? {...u, credits: newCreditValue} : u));
        if(currentUser?.id === userId) {
            setCurrentUser(prev => prev ? {...prev, credits: newCreditValue} : null);
        }
        toast.success("User credits updated.");
    };
    
    const adminToggleUserBlock = (userId: string) => {
        setUsers(prev => prev.map(u => u.id === userId ? {...u, isBlocked: !u.isBlocked} : u));
        toast.success("User block status changed.");
    };
    
    const adminUpdatePaymentDetails = (details: { methodName: string; accountNumber: string; }) => {
        setSettings(prev => ({...prev, paymentDetails: {...prev.paymentDetails, ...details}}));
        toast.success("Payment details updated.");
    };
    
    const adminUpdateQrCode = (dataUrl: string) => {
        setSettings(prev => ({...prev, paymentDetails: {...prev.paymentDetails, qrCodeUrl: dataUrl}}));
        toast.success("QR Code updated.");
    };
    
    const adminAddPackage = (pkg: Omit<CreditPackage, 'id'>) => {
        const newPackage = { ...pkg, id: `pkg-${Date.now()}` };
        setSettings(prev => ({ ...prev, creditPackages: [...prev.creditPackages, newPackage] }));
        toast.success("Credit package added.");
    };
    
    const adminUpdatePackage = (pkg: CreditPackage) => {
        setSettings(prev => ({ ...prev, creditPackages: prev.creditPackages.map(p => p.id === pkg.id ? pkg : p) }));
        toast.success("Credit package updated.");
    };

    const adminDeletePackage = (pkgId: string) => {
        setSettings(prev => ({ ...prev, creditPackages: prev.creditPackages.filter(p => p.id !== pkgId) }));
        toast.success("Credit package deleted.");
    };

    return (
        <GlobalStateContext.Provider value={{
            currentUser, isAuthenticated, users, payments, settings,
            login, signup, logout, deductCredit, addPaymentRequest, approvePayment, rejectPayment,
            adminUpdateUserCredits, adminToggleUserBlock, adminUpdatePaymentDetails, adminUpdateQrCode,
            adminAddPackage, adminUpdatePackage, adminDeletePackage
        }}>
            {children}
        </GlobalStateContext.Provider>
    );
};
