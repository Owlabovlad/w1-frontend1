
import React, { useState, Fragment } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { LogOut, Settings, Users, X, Lock, Save, AtSign } from 'lucide-react';
import { mockUser } from '../lib/mockData';

// --- Settings Modal ---

const settingsSchema = yup.object().shape({
  currentPassword: yup.string().required('Current password is required'),
  newPassword: yup.string().min(6, 'Password must be at least 6 characters').required('New password is required'),
});

type SettingsFormData = yup.InferType<typeof settingsSchema>;

const SettingsModal: React.FC<{ isOpen: boolean; onClose: () => void; }> = ({ isOpen, onClose }) => {
  const { control, handleSubmit, formState: { errors } } = useForm<SettingsFormData>({
    resolver: yupResolver(settingsSchema),
  });

  const onSubmit = (data: SettingsFormData) => {
    console.log('Settings updated:', data);
    onClose();
  };
  
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md m-4">
        <div className="p-6 border-b flex justify-between items-center">
          <h2 className="text-xl font-bold text-[#1f0f2e]">Account</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={24} /></button>
        </div>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="p-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-500">Email</label>
              <div className="relative mt-1">
                <AtSign size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  value={mockUser.email}
                  disabled
                  className="w-full pl-10 pr-4 py-2 bg-gray-100 border border-gray-200 rounded-md text-gray-500"
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Current Password</label>
               <Controller
                  name="currentPassword"
                  control={control}
                  render={({ field }) => (
                     <div className="relative mt-1">
                        <Lock size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input {...field} type="password" placeholder="Enter your password..." className={`w-full pl-10 pr-4 py-2 border ${errors.currentPassword ? 'border-red-400' : 'border-gray-300'} rounded-md focus:ring-[#ed3253] focus:border-[#ed3253]`} />
                    </div>
                  )}
                />
              {errors.currentPassword && <p className="text-red-500 text-xs mt-1">{errors.currentPassword.message}</p>}
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">New Password</label>
              <Controller
                  name="newPassword"
                  control={control}
                  render={({ field }) => (
                    <div className="relative mt-1">
                        <Lock size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input {...field} type="password" placeholder="Enter your new password..." className={`w-full pl-10 pr-4 py-2 border ${errors.newPassword ? 'border-red-400' : 'border-gray-300'} rounded-md focus:ring-[#ed3253] focus:border-[#ed3253]`} />
                    </div>
                  )}
                />
              {errors.newPassword && <p className="text-red-500 text-xs mt-1">{errors.newPassword.message}</p>}
            </div>
          </div>
          <div className="p-6 bg-gray-50 rounded-b-lg flex justify-end">
            <button type="submit" className="bg-[#ed3253] text-white font-bold py-2 px-4 rounded-lg hover:bg-opacity-90 transition-colors flex items-center gap-2">
              <Save size={16}/>
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};


// --- Header ---

const Header: React.FC = () => {
    const [isDropdownOpen, setDropdownOpen] = useState(false);
    const [isSettingsOpen, setSettingsOpen] = useState(false);
    const navigate = useNavigate();

    const handleLogout = () => {
        navigate('/auth/sign-in');
    };

    return (
        <header className="bg-white shadow-sm p-4">
            <div className="max-w-7xl mx-auto flex justify-between items-center">
                <Link to="/main/dashboard" className="text-2xl font-bold text-[#1f0f2e]">
                    AudioStream
                </Link>
                <div className="relative">
                    <button onClick={() => setDropdownOpen(!isDropdownOpen)} className="flex items-center gap-2">
                        <img src={mockUser.avatarUrl} alt="User Avatar" className="w-10 h-10 rounded-full" />
                    </button>
                    {isDropdownOpen && (
                        <div className="absolute right-0 mt-2 w-56 bg-white rounded-md shadow-lg z-20">
                            <div className="py-1">
                                <button onClick={() => { setSettingsOpen(true); setDropdownOpen(false); }} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2">
                                    <Settings size={16} />
                                    <span>Settings</span>
                                </button>
                                 <button className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2">
                                    <Users size={16} />
                                    <span>Switch Publisher</span>
                                </button>
                                <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2">
                                    <LogOut size={16} />
                                    <span>Logout</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            <SettingsModal isOpen={isSettingsOpen} onClose={() => setSettingsOpen(false)} />
        </header>
    );
};

// --- Main Layout ---

export const MainLayout: React.FC = () => {
    return (
        <div className="min-h-screen bg-gray-50">
            <Header />
            <main className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
                <Outlet />
            </main>
        </div>
    );
};
