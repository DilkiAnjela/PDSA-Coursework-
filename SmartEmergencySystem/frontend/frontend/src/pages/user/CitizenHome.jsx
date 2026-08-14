import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, AlertTriangle, PhoneCall, History, User, LogOut, ArrowRight, Activity, HeartPulse } from 'lucide-react';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';

export const CitizenHome = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    // Clear user session/token if stored
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Navbar */}
      

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Hero Emergency Banner */}
        <div className="relative overflow-hidden bg-gradient-to-r from-red-600 to-rose-700 rounded-3xl shadow-xl text-white p-8 sm:p-12">
          <div className="absolute right-0 bottom-0 transform translate-x-10 translate-y-10 opacity-10 pointer-events-none">
            <ShieldAlert className="w-96 h-96" />
          </div>
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider mb-4">
              <Activity className="w-3.5 h-3.5 animate-pulse" /> Emergency Response System
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-4">
              Fast & Reliable Medical Assistance When You Need It Most
            </h1>
            <p className="text-red-100 text-base sm:text-lg mb-8 leading-relaxed">
              Submit your emergency coordinates and details instantly to dispatch the nearest available ambulance and coordinate immediate hospital care.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                onClick={() => navigate('emergency-request')}
                className="bg-red-200 text-red-600 hover:bg-red-50 font-bold px-8 py-4 rounded-2xl shadow-lg flex items-center justify-center gap-2 text-lg transition transform hover:-translate-y-0.5"
              >
                <AlertTriangle className="w-6 h-6 text-red-600 animate-bounce" />
                Make Emergency Request
                <ArrowRight className="w-5 h-5 ml-1" />
              </Button>
            </div>
          </div>
        </div>

        {/* Info Grid Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6 border border-gray-100 shadow-sm hover:shadow-md transition bg-white rounded-2xl">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl w-fit mb-4">
              <HeartPulse className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Priority Triage</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Requests are automatically prioritized based on critical patient conditions to ensure urgent cases receive immediate priority response.
            </p>
          </Card>

          <Card className="p-6 border border-gray-100 shadow-sm hover:shadow-md transition bg-white rounded-2xl">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl w-fit mb-4">
              <Activity className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Optimal Routing</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Advanced shortest-path algorithms calculate the fastest driving routes from ambulance stations to your exact geographical coordinates.
            </p>
          </Card>

          <Card className="p-6 border border-gray-100 shadow-sm hover:shadow-md transition bg-white rounded-2xl">
            <div className="p-3 bg-purple-50 text-purple-600 rounded-xl w-fit mb-4">
              <PhoneCall className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Hospital Coordination</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Seamless matching with the nearest medical facility with available emergency beds and specialized ICU capacities.
            </p>
          </Card>
        </div>

      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-500">
          &copy; {new Date().getFullYear()} Smart Emergency Route & Ambulance Management System. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default CitizenHome;