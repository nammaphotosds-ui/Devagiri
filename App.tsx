import React, { useState, useEffect, useRef } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import DashboardPage from './components/DashboardPage';
import InventoryPage from './components/InventoryPage';
import { CustomersPage } from './components/CustomersPage';
import BillingPage from './components/BillingPage';
import SettingsPage from './components/SettingsPage';
import ReportsPage from './components/ReportsPage';
import type { Page, GoogleTokenResponse, CurrentUser } from './types';
import Logo from './components/Logo';
import { useAuthContext } from './context/AuthContext';
import { useDataContext } from './context/DataContext';
import { useUIContext } from './context/UIContext';
import useLocalStorage from './hooks/useLocalStorage';

const CLIENT_ID = "439419338091-qfb0i2fdjhkbgovuo7q28m6eqa5mr8ko.apps.googleusercontent.com";


const WelcomeScreen: React.FC = () => (
    <div className="flex h-full w-full items-center justify-center">
      <div className="text-center">
        <div className="relative w-40 h-40 mx-auto mb-8">
          <div className="absolute inset-0 border-2 border-brand-gold/30 rounded-full animate-ping"></div>
          <div className="absolute inset-2 border-2 border-brand-gold/50 rounded-full animate-ping [animation-delay:-0.5s]"></div>
          <img src="https://ik.imagekit.io/9y4qtxuo0/IMG_20250927_202057_913.png?updatedAt=1758984948163" alt="Logo" className="w-40 h-40 object-contain" />
        </div>
        <h1 className="text-5xl font-serif tracking-wider text-brand-charcoal" style={{ textShadow: '1px 1px 3px rgba(0,0,0,0.1)' }}>
          DEVAGIRIKAR
        </h1>
        <p className="text-2xl text-brand-gold-dark tracking-[0.2em]">JEWELLERYS</p>
      </div>
    </div>
);

// --- Login Screens ---

const AdminLoginScreen: React.FC<{onBack: () => void}> = ({onBack}) => {
    const [gsiClient, setGsiClient] = useState<any>(null);
    const [, setTokenResponse] = useLocalStorage<GoogleTokenResponse | null>('googleTokenResponse', null);
    const { setCurrentUser } = useAuthContext();
    const [error, setError] = useState<string | null>(null);
    const [isConnecting, setIsConnecting] = useState(false);

    useEffect(() => {
        if (gsiClient) return;
        const intervalId = setInterval(() => {
            // @ts-ignore
            if (window.google) {
                clearInterval(intervalId);
                // @ts-ignore
                const client = window.google.accounts.oauth2.initTokenClient({
                    client_id: CLIENT_ID,
                    scope: 'https://www.googleapis.com/auth/drive.appdata',
                    callback: (response: any) => {
                        setIsConnecting(false);
                        if (response.error) {
                             console.error('Error from Google:', response);
                             setError(`Failed to connect: ${response.error_description || response.error}. Please try again.`);
                             setTokenResponse(null);
                             return;
                        }
                        if (response.access_token) {
                            console.log('Received Access Token.');
                            const tokenData = { ...response, expires_at: Date.now() + (response.expires_in * 1000) };
                            setTokenResponse(tokenData);
                            setCurrentUser({ role: 'admin', id: 'admin' });
                            setError(null);
                            window.location.reload();
                        }
                    },
                });
                setGsiClient(client);
            }
        }, 200);
        return () => clearInterval(intervalId);
    }, [gsiClient, setTokenResponse, setCurrentUser]);

    const handleConnect = () => {
        if (gsiClient) {
            setIsConnecting(true);
            gsiClient.requestAccessToken();
        } else {
            setError('Google Sign-In is not ready. Please try again.');
        }
    };

    return (
        <div className="flex flex-col items-center justify-center h-full text-center p-4">
             <img src="https://ik.imagekit.io/9y4qtxuo0/IMG_20250927_202057_913.png?updatedAt=1758984948163" alt="Logo" className="w-32 h-32 object-contain mb-4"/>
             <h2 className="text-3xl font-serif text-brand-charcoal mb-2">Admin Login</h2>
             <p className="text-gray-600 mb-8">Sign in with your Google account to manage the store.</p>
             <button onClick={handleConnect} disabled={isConnecting} className="px-8 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-70">
                {isConnecting ? 'Connecting...' : 'Connect with Google'}
             </button>
             {error && <p className="text-red-600 mt-4 text-sm">{error}</p>}
             <button onClick={onBack} className="mt-8 text-gray-600 text-sm">Back to main login</button>
        </div>
    );
};

const StaffLoginScreen: React.FC<{onBack: () => void}> = ({onBack}) => {
    const { loginAsStaff } = useAuthContext();
    const [staffId, setStaffId] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        const success = await loginAsStaff(staffId, password);
        if (!success) {
            setError('Invalid Staff ID or Password.');
        }
        setIsLoading(false);
    };

    return (
        <div className="flex flex-col items-center justify-center h-full text-center p-4">
            <img src="https://ik.imagekit.io/9y4qtxuo0/IMG_20250927_202057_913.png?updatedAt=1758984948163" alt="Logo" className="w-32 h-32 object-contain mb-4"/>
            <h2 className="text-3xl font-serif text-brand-charcoal mb-2">Staff Login</h2>
            <form onSubmit={handleSubmit} className="w-full max-w-xs space-y-4">
                <input type="text" value={staffId} onChange={e => setStaffId(e.target.value)} placeholder="Staff ID" className="w-full p-3 border rounded" required />
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" className="w-full p-3 border rounded" required />
                <button type="submit" disabled={isLoading} className="w-full p-3 bg-brand-gold text-brand-charcoal rounded-lg font-semibold hover:bg-brand-gold-dark transition disabled:opacity-70">
                    {isLoading ? 'Logging in...' : 'Login'}
                </button>
                {error && <p className="text-red-600 text-sm">{error}</p>}
            </form>
            <button onClick={onBack} className="mt-8 text-gray-600 text-sm">Back to main login</button>
        </div>
    );
};

const LoginScreen: React.FC = () => {
    const [loginType, setLoginType] = useState<'chooser' | 'admin' | 'staff'>('chooser');

    const renderContent = () => {
        switch(loginType) {
            case 'admin':
                return <AdminLoginScreen onBack={() => setLoginType('chooser')} />;
            case 'staff':
                return <StaffLoginScreen onBack={() => setLoginType('chooser')} />;
            case 'chooser':
            default:
                 return (
                    <div className="flex h-full w-full flex-col items-center justify-center p-8 text-brand-charcoal">
                        <div className="flex flex-col items-center text-center mb-16">
                            <img src="https://ik.imagekit.io/9y4qtxuo0/IMG_20250927_202057_913.png?updatedAt=1758984948163" alt="Logo" className="w-40 h-40 object-contain mb-6"/>
                            <h1 className="text-5xl font-serif tracking-wider">DEVAGIRIKAR</h1>
                            <p className="text-2xl text-brand-gold-dark tracking-[0.2em]">JEWELLERYS</p>
                        </div>
                        <div className="flex flex-col gap-4 w-full max-w-xs">
                            <button onClick={() => setLoginType('admin')} className="w-full p-4 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition">Admin Login</button>
                            <button onClick={() => setLoginType('staff')} className="w-full p-4 bg-brand-gold text-brand-charcoal font-semibold rounded-lg shadow-md hover:bg-brand-gold-dark transition">Staff Login</button>
                        </div>
                    </div>
                );
        }
    };
    
    return renderContent();
};


// --- Icon Components ---
export const BillingIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>;
export const AddUserIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="23" y1="11" x2="17" y2="11"/><line x1="20" y1="8" x2="20" y2="14"/></svg>;
const ExitIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>;
const PencilIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>;
export const SendIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>;
const ExpandIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>;
const CompressIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/></svg>;
const HomeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>;
const InventoryIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>;
const UsersIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
const ReportsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="M7 12h4v8H7z"/><path d="M12 8h4v12h-4z"/><path d="M17 14h4v6h-4z"/></svg>;
const SettingsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>;
const LogoutIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>;


// New Global App Header
const AppHeader: React.FC<{
    currentPage: Page;
    setCurrentPage: (page: Page) => void;
}> = ({ currentPage, setCurrentPage }) => {
    const { isFullscreen, toggleFullscreen } = useUIContext();
    return (
        <div className="flex justify-between items-start mb-6">
            <div className="flex items-center">
                <img src="https://ik.imagekit.io/9y4qtxuo0/IMG_20250927_202057_913.png?updatedAt=1758984948163" alt="Logo" className="w-12 h-12 object-contain" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))' }} />
                <div className="ml-2">
                    <h1 className="text-xl font-serif tracking-wider text-brand-charcoal" style={{ textShadow: '1px 1px 3px rgba(0,0,0,0.1)' }}>
                        DEVAGIRIKAR
                    </h1>
                    <p className="text-sm text-brand-gold-dark tracking-[0.1em] -mt-1">JEWELLERYS</p>
                </div>
            </div>
            <div className="flex items-center gap-2">
                <button
                    onClick={toggleFullscreen}
                    className="p-3 bg-white/40 backdrop-blur-md rounded-full shadow-md text-brand-charcoal opacity-50 hover:opacity-100 transition"
                    aria-label={isFullscreen ? 'Exit full-screen' : 'Enter full-screen'}
                >
                    {isFullscreen ? <CompressIcon /> : <ExpandIcon />}
                </button>
                {currentPage !== 'DASHBOARD' && (
                    <button
                        onClick={() => setCurrentPage('DASHBOARD')}
                        className="p-3 bg-white/60 backdrop-blur-md rounded-full shadow-md text-brand-charcoal hover:bg-white transition"
                        aria-label="Go to Dashboard"
                    >
                        <ExitIcon />
                    </button>
                )}
            </div>
        </div>
    );
};
// --- Global Modal and Forms ---
const Modal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }> = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md relative max-h-[90vh] overflow-y-auto">
                <h2 className="text-2xl font-bold mb-4">{title}</h2>
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-gray-800">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                </button>
                {children}
            </div>
        </div>
    );
};

const AddCustomerForm: React.FC<{onClose: () => void}> = ({ onClose }) => {
    const { addCustomer } = useDataContext();
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [dob, setDob] = useState('');
    const [submissionStatus, setSubmissionStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !phone) {
            return;
        }
        setSubmissionStatus('saving');
        try {
            await addCustomer({
                name,
                phone,
                dob: dob || undefined,
            });
            setSubmissionStatus('saved');
            toast.success('Customer added successfully!');
            setTimeout(() => {
                onClose();
            }, 1000);
        } catch (error) {
            console.error("Failed to add customer:", error);
            toast.error("An error occurred while saving the customer. Please check your connection and try again.");
            setSubmissionStatus('idle');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <input type="text" placeholder="Customer Name" value={name} onChange={e => setName(e.target.value)} className="w-full p-2 border rounded" required />
            <input type="tel" placeholder="Phone Number" value={phone} onChange={e => setPhone(e.target.value)} className="w-full p-2 border rounded" required />
            <div>
                <label htmlFor="dob" className="block text-sm font-medium text-gray-700">Date of Birth (Optional)</label>
                <input type="date" id="dob" value={dob} onChange={e => setDob(e.target.value)} className="w-full p-2 border rounded mt-1" />
            </div>
            <button
                type="submit"
                disabled={submissionStatus !== 'idle'}
                className={`w-full p-3 rounded-lg font-semibold transition ${
                    submissionStatus === 'saved'
                        ? 'bg-green-600 text-white'
                        : submissionStatus === 'saving'
                        ? 'bg-gray-400 text-white opacity-70'
                        : 'bg-brand-gold text-brand-charcoal hover:bg-brand-gold-dark'
                }`}
            >
              {submissionStatus === 'saving' ? 'Saving...' : submissionStatus === 'saved' ? 'Saved!' : 'Add Customer'}
            </button>
        </form>
    );
};

// Unified Global Navigation Menu (replaces Sidebar and old FAB)
const GlobalNavMenu: React.FC<{
    currentUser: CurrentUser;
    setCurrentPage: (page: Page) => void;
    onLogout: () => void;
}> = ({ currentUser, setCurrentPage, onLogout }) => {
    const { openAddCustomerModal } = useUIContext();
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

     useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleAction = (action: () => void) => {
      action();
      setIsOpen(false);
    }

    const baseNavItems = [
        { page: 'DASHBOARD' as Page, label: 'Dashboard', icon: <HomeIcon /> },
        { page: 'CUSTOMERS' as Page, label: 'Customers', icon: <UsersIcon /> },
        { page: 'BILLING' as Page, label: 'Create Bill', icon: <BillingIcon /> },
    ];
    const adminNavItems = [
        ...baseNavItems,
        { page: 'INVENTORY' as Page, label: 'Inventory', icon: <InventoryIcon /> },
        { page: 'REPORTS' as Page, label: 'Reports', icon: <ReportsIcon /> },
        { page: 'SETTINGS' as Page, label: 'Settings', icon: <SettingsIcon /> },
    ];
    const navItems = currentUser.role === 'admin' ? adminNavItems : baseNavItems;

    const actionItems = [
        { label: 'Add Customer', icon: <AddUserIcon />, onClick: openAddCustomerModal },
        { label: 'Logout', icon: <LogoutIcon />, onClick: onLogout },
    ];

    return (
        <div ref={menuRef} className="fixed bottom-6 right-6 z-40" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px))' }}>
            {isOpen && (
                 <div className="absolute bottom-full mb-4 w-56 right-0 flex flex-col items-end gap-3">
                    {navItems.map(item => (
                         <button key={item.page} onClick={() => handleAction(() => setCurrentPage(item.page))} className="w-full flex items-center justify-start bg-white shadow-lg rounded-full text-left p-3 font-semibold hover:bg-gray-100 transition">
                            {item.icon} <span className="ml-3">{item.label}</span>
                        </button>
                    ))}
                    <div className="w-full border-t my-1"></div>
                     {actionItems.map(item => (
                         <button key={item.label} onClick={() => handleAction(item.onClick)} className="w-full flex items-center justify-start bg-white shadow-lg rounded-full text-left p-3 font-semibold hover:bg-gray-100 transition">
                            {item.icon} <span className="ml-3">{item.label}</span>
                        </button>
                    ))}
                </div>
            )}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`w-16 h-16 rounded-full bg-brand-gold text-brand-charcoal shadow-lg flex items-center justify-center transform transition-all duration-300 ${isOpen ? 'rotate-90' : ''}`}
                aria-label="Open navigation menu"
            >
               {isOpen ? <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg> : <PencilIcon />}
            </button>
        </div>
    );
};


const AppContent: React.FC = () => {
  const { isInitialized, currentUser, error, setCurrentUser } = useAuthContext();
  const { isAddCustomerModalOpen, closeAddCustomerModal } = useUIContext();
  const [currentPage, setCurrentPage] = useState<Page>('DASHBOARD');

  const handleLogout = () => {
    setCurrentUser(null);
    window.location.reload();
  };

  if (!isInitialized) {
      return <WelcomeScreen />;
  }

  if (error) {
      return (
           <div className="flex h-full w-full items-center justify-center p-4">
              <div className="text-center bg-white p-8 rounded-lg shadow-lg max-w-md">
                <h1 className="text-2xl font-bold text-red-700 mb-4">An Error Occurred</h1>
                <p className="text-red-600 mb-6">{error}</p>
                <p className="text-gray-600">Please try refreshing the page. If you are an admin, try reconnecting to Google Drive from the settings menu.</p>
              </div>
            </div>
      );
  }

  if (!currentUser) {
      return <LoginScreen />;
  }

  const renderPage = () => {
    const isStaff = currentUser.role === 'staff';
    
    // Staff restrictions
    if (isStaff && (currentPage === 'INVENTORY' || currentPage === 'REPORTS' || currentPage === 'SETTINGS')) {
        return <DashboardPage setCurrentPage={setCurrentPage} />;
    }

    switch (currentPage) {
      case 'DASHBOARD':
        return <DashboardPage setCurrentPage={setCurrentPage} />;
      case 'INVENTORY':
        return <InventoryPage />;
      case 'CUSTOMERS':
      	return <CustomersPage />;
      case 'BILLING':
        return <BillingPage setCurrentPage={setCurrentPage} />;
      case 'REPORTS':
        return <ReportsPage setCurrentPage={setCurrentPage} />;
      case 'SETTINGS':
        return <SettingsPage />;
      default:
        return <DashboardPage setCurrentPage={setCurrentPage}/>;
    }
  };

  return (
    <div className="h-full font-sans text-brand-charcoal">
      <Toaster position="top-center" reverseOrder={false} />
      <main className="h-full overflow-y-auto">
        <div 
          className="px-4 md:p-8"
           style={{ 
              paddingTop: `calc(1rem + env(safe-area-inset-top, 0px))`, 
              paddingBottom: `calc(6rem + env(safe-area-inset-bottom, 0px))` // Increased bottom padding for FAB
          }}
         >
            <AppHeader
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
            />
            {renderPage()}
        </div>
      </main>
      <Modal isOpen={isAddCustomerModalOpen} onClose={closeAddCustomerModal} title="Add New Customer">
          <AddCustomerForm onClose={closeAddCustomerModal} />
      </Modal>
      <GlobalNavMenu
        currentUser={currentUser}
        setCurrentPage={setCurrentPage}
        onLogout={handleLogout}
      />
    </div>
  );
};

const App: React.FC = () => {
    return <AppContent />;
}
export default App;