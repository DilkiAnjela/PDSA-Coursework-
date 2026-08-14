import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, User, LogOut, ChevronDown, Activity } from 'lucide-react';
import { authService } from '../../services/authService';

export default function Navbar() {
    const navigate = useNavigate();
    const token = localStorage.getItem('jwt_token');
    const role = authService.getCurrentRole();
    const userName = localStorage.getItem('user_name') || localStorage.getItem('fullName') || 'User';
    const [showCitizenDropdown, setShowCitizenDropdown] = useState(false);

    const handleLogout = () => {
        authService.logout();
        navigate('/login');
    };

    return (
        <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100 h-20 flex items-center justify-between px-8 shadow-sm transition-all">
            {/* Logo / Brand */}
            <div className="flex items-center space-x-3">
                <div className="bg-gradient-to-tr from-red-600 to-rose-500 p-2.5 rounded-2xl text-white shadow-md shadow-red-500/20">
                    <ShieldAlert className="w-6 h-6" />
                </div>
                <div>
                    <Link to="/" className="font-black text-gray-900 tracking-tight text-xl no-underline">SmartEMS</Link>
                    <span className="hidden sm:inline-block ml-2 px-2.5 py-0.5 text-xs font-bold bg-red-50 text-red-600 rounded-full border border-red-100 uppercase">
                        {token ? (role || 'User') : 'Portal'}
                    </span>
                </div>
            </div>

            {/* Horizontal Nav Links & Actions */}
            <div className="flex items-center space-x-6">
                <div className="hidden md:flex items-center gap-6 text-sm font-semibold text-gray-600">
                    <Link to="/" className="hover:text-red-600 transition no-underline">Home</Link>
                
                    
                    {token && role === 'ADMIN' && (
                        <Link to="/admin-dashboard" className="hover:text-red-600 transition no-underline">Admin Panel</Link>
                    )}
                    {token && role === 'HOSPITAL' && (
                        <Link to="/hospital-dashboard" className="hover:text-red-600 transition no-underline">Hospital Portal</Link>
                    )}
                </div>

                {token ? (
                    <div className="flex items-center space-x-4 pl-4 border-l border-gray-200">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-indigo-600 text-white rounded-2xl flex items-center justify-center font-bold text-sm shadow-md shadow-blue-500/10">
                                <User className="w-5 h-5" />
                            </div>
                            <div className="hidden md:block text-left">
                                <p className="text-sm font-bold text-gray-900 leading-tight">{userName}</p>
                                <p className="text-xs text-gray-400 font-medium capitalize mt-0.5">{role ? role.toLowerCase() : 'User'}</p>
                            </div>
                        </div>
                        <button 
                            onClick={handleLogout}
                            className="inline-flex items-center gap-1.5 text-sm font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-4 py-2.5 rounded-xl transition cursor-pointer shadow-sm"
                        >
                            <LogOut className="w-4 h-4" />
                            Logout
                        </button>
                    </div>
                ) : (
                    <div className="flex items-center space-x-3 pl-4 border-l border-gray-200">
                        {/* Citizen Dropdown */}
                        <div className="relative">
                            <button
                                onClick={() => setShowCitizenDropdown(!showCitizenDropdown)}
                                className="inline-flex items-center gap-2 bg-gradient-to-r from-red-600 to-rose-600 text-white text-sm font-bold px-4 py-2.5 rounded-xl shadow-md hover:from-red-700 hover:to-rose-700 transition cursor-pointer"
                            >
                                <User className="w-4 h-4" />
                                Citizen Portal
                                <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${showCitizenDropdown ? 'rotate-180' : ''}`} />
                            </button>

                            {showCitizenDropdown && (
                                <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                                    <button
                                        onClick={() => { setShowCitizenDropdown(false); navigate('/login'); }}
                                        className="w-full text-left px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-red-50 hover:text-red-600 transition border-b border-gray-100 cursor-pointer"
                                    >
                                        Login
                                    </button>
                                    <button
                                        onClick={() => { setShowCitizenDropdown(false); navigate('/register'); }}
                                        className="w-full text-left px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-red-50 hover:text-red-600 transition cursor-pointer"
                                    >
                                        Register
                                    </button>
                                </div>
                            )}
                        </div>

                        <Link 
                            to="/login" 
                            className="text-sm font-bold text-gray-700 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 border border-gray-200 px-4 py-2.5 rounded-xl transition shadow-sm no-underline"
                        >
                            Staff Login
                        </Link>
                    </div>
                )}
            </div>
        </nav>
    );
}