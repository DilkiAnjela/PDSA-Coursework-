import React, { useState, useEffect } from 'react';
import { ShieldAlert, Truck, Building2, AlertOctagon, Clock, Activity, RefreshCw, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { StatusBadge } from '../../components/StatusBadge';
import EmergencyMap from '../../components/map/EmergencyMap';
import api from '../../services/api';

export const AdminDashboard = () => {
    const navigate = useNavigate();
    const [emergencies, setEmergencies] = useState([]);
    const [ambulances, setAmbulances] = useState([]);
    const [hospitals, setHospitals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchRealDatabaseData();
    }, []);

    const fetchRealDatabaseData = async () => {
        setLoading(true);
        setError('');
        try {
            // Fetch live operational data directly from your database routes
            const [emgRes, ambRes, hospRes] = await Promise.all([
                api.get('/emergencies'),
                api.get('/ambulances'),
                api.get('/hospitals')
            ]);
            
            setEmergencies(emgRes.data || []);
            setAmbulances(ambRes.data || []);
            setHospitals(hospRes.data || []);
        } catch (err) {
            console.error("Failed to load real database data:", err);
            setError('Failed to connect to the database server.');
        } finally {
            setLoading(false);
        }
    };

    // Calculate live dynamic metrics from actual database records
    const totalCount = emergencies.length;
    const pendingCount = emergencies.filter(e => String(e.status).toUpperCase() === 'PENDING').length;
    const criticalCount = emergencies.filter(e => String(e.priority).toUpperCase() === 'CRITICAL' || String(e.patient_condition).toUpperCase() === 'CRITICAL').length;
    const activeTripsCount = emergencies.filter(e => 
        String(e.status).toUpperCase() === 'EN_ROUTE_TO_HOSPITAL' || 
        String(e.status).toUpperCase() === 'AMBULANCE_EN_ROUTE' ||
        String(e.status).toUpperCase() === 'DISPATCHED'
    ).length;

    const stats = [
        { title: 'Total Emergencies', value: totalCount, icon: ShieldAlert, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100' },
        { title: 'Pending Tasks', value: pendingCount, icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-100' },
        { title: 'Critical Status', value: criticalCount, icon: AlertOctagon, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-100' },
        { title: 'Active Trips', value: activeTripsCount, icon: Truck, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-100' },
    ];

    return (
        <DashboardLayout role="DISPATCHER">
            <div className="space-y-6 max-w-7xl mx-auto">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Operations Command Center</h1>
                        <p className="text-sm text-gray-500 mt-1">Live data monitoring straight from the database.</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button 
                            onClick={() => navigate('/adduser')}
                            variant="outline"
                            className="flex items-center gap-2 text-sm font-semibold text-gray-700 bg-white border border-gray-200 px-4 py-2 rounded-xl shadow-sm hover:bg-gray-50 transition"
                        >
                            <UserPlus size={16} />
                            Add User
                        </Button>
                        <button 
                            onClick={fetchRealDatabaseData} 
                            className="flex items-center gap-2 text-sm font-semibold text-gray-700 bg-white border border-gray-200 px-3 py-2 rounded-xl shadow-sm hover:bg-gray-50 transition"
                        >
                            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                            Refresh Data
                        </button>
                        <div className="flex items-center gap-2 text-sm font-medium text-emerald-600 bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200 shadow-sm">
                            <span className="relative flex h-3 w-3">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                            </span>
                            Database Connected
                        </div>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl">
                        {error}
                    </div>
                )}

                {/* Top Statistics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {stats.map((s, i) => (
                        <Card key={i} className={`flex items-center p-5 border shadow-sm hover:shadow-md transition-shadow duration-300 ${s.border}`}>
                            <div className={`p-4 rounded-2xl ${s.bg} mr-5`}>
                                <s.icon className={`w-8 h-8 ${s.color}`} />
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">{s.title}</p>
                                <p className="text-3xl font-extrabold text-gray-900 mt-1">{loading ? '...' : s.value}</p>
                            </div>
                        </Card>
                    ))}
                </div>

                {/* Row: Priority Queue & Live Map Integration */}
                <div className="grid lg:grid-cols-3 gap-6">
                    <Card title="Database Emergency Queue" className="lg:col-span-2 shadow-sm border border-gray-100">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="text-gray-500 bg-gray-50 border-y">
                                    <tr>
                                        <th className="py-3 px-4 font-semibold">Request #</th>
                                        <th className="py-3 px-4 font-semibold">Type</th>
                                        <th className="py-3 px-4 font-semibold">Priority</th>
                                        <th className="py-3 px-4 font-semibold">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {loading ? (
                                        <tr><td colSpan="4" className="py-8 text-center text-gray-500 animate-pulse">Fetching records from DB...</td></tr>
                                    ) : emergencies.length === 0 ? (
                                        <tr>
                                            <td colSpan="4" className="py-12 text-center">
                                                <div className="flex flex-col items-center justify-center text-gray-400">
                                                    <Activity className="w-12 h-12 mb-3 opacity-20" />
                                                    <p>No active emergencies found in the database.</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        emergencies.slice(0, 5).map((emg) => (
                                            <tr key={emg.id} className="hover:bg-blue-50/50 transition-colors">
                                                <td className="py-4 px-4 font-bold text-gray-700">{emg.request_number}</td>
                                                <td className="py-4 px-4 font-medium text-gray-900">{emg.emergency_type}</td>
                                                <td className="py-4 px-4"><StatusBadge status={emg.priority} /></td>
                                                <td className="py-4 px-4"><StatusBadge status={emg.status} /></td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </Card>

                    <Card title="Live Operations Map" className="flex flex-col shadow-sm border border-gray-100">
                        <div className="w-full h-full min-h-[300px] overflow-hidden rounded-xl border border-gray-200 shadow-inner">
                            <EmergencyMap 
                                center={[6.5854, 79.9607]} 
                                zoom={12}
                                emergencyLocation={emergencies.length > 0 ? { lat: emergencies[0].latitude, lon: emergencies[0].longitude } : null}
                            />
                        </div>
                    </Card>
                </div>

                {/* Bottom: Fleet & Hospital Overview */}
                <div className="grid lg:grid-cols-2 gap-6">
                    {/* Active Fleet from DB */}
                    <Card title="Ambulance Fleet (Live DB)" className="shadow-sm border border-gray-100">
                        <div className="space-y-3 mt-2 max-h-[320px] overflow-y-auto pr-2">
                            {loading ? (
                                <p className="text-gray-500 text-center py-4">Querying database...</p>
                            ) : ambulances.length === 0 ? (
                                <p className="text-gray-500 text-center py-4">No ambulances registered in the database.</p>
                            ) : (
                                ambulances.map((amb) => (
                                    <div key={amb.id} className="flex justify-between items-center p-4 border border-gray-100 rounded-xl bg-white hover:border-blue-200 hover:shadow-md transition-all">
                                        <div className="flex items-center gap-4">
                                            <div className={`p-3 rounded-full ${
                                                amb.status === 'AVAILABLE' ? 'bg-green-100 text-green-600' : 
                                                amb.status === 'ON_DUTY' ? 'bg-blue-100 text-blue-600' : 'bg-red-100 text-red-600'
                                            }`}>
                                                <Truck size={20} />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-gray-900">{amb.ambulance_number}</h4>
                                                <p className="text-xs text-gray-500 font-medium">{amb.ambulance_type} | Reg: {amb.registration_number}</p>
                                            </div>
                                        </div>
                                        <StatusBadge status={amb.status} />
                                    </div>
                                ))
                            )}
                        </div>
                    </Card>
                    
                    {/* Hospital Occupancy from DB */}
                    <Card title="Hospital Capacity Network (Live DB)" className="shadow-sm border border-gray-100">
                        <div className="space-y-4 mt-2 max-h-[320px] overflow-y-auto pr-2">
                            {loading ? (
                                <p className="text-gray-500 text-center py-4">Querying database...</p>
                            ) : hospitals.length === 0 ? (
                                <p className="text-gray-500 text-center py-4">No hospitals registered in the database.</p>
                            ) : (
                                hospitals.map((hospital) => {
                                    const total = hospital.emergency_capacity || 0;
                                    const available = hospital.available_emergency_beds || 0;
                                    const occupied = Math.max(0, total - available);
                                    const percent = total > 0 ? Math.round((occupied / total) * 100) : 0;
                                    
                                    let barColor = 'bg-emerald-500';
                                    let badgeStatus = 'AVAILABLE';
                                    if (percent >= 90) { barColor = 'bg-red-500'; badgeStatus = 'CRITICAL'; }
                                    else if (percent >= 75) { barColor = 'bg-yellow-500'; badgeStatus = 'BUSY'; }

                                    return (
                                        <div key={hospital.id} className="p-4 border border-gray-100 rounded-xl bg-gray-50/50 hover:bg-white hover:shadow-md transition-all">
                                            <div className="flex justify-between items-start mb-3">
                                                <div>
                                                    <span className="text-sm font-bold text-gray-900">{hospital.name}</span>
                                                    <p className="text-xs text-gray-500 mt-0.5 truncate max-w-[200px]">{hospital.address}</p>
                                                </div>
                                                <StatusBadge status={hospital.status === 'AVAILABLE' ? badgeStatus : hospital.status} />
                                            </div>
                                            
                                            <div>
                                                <div className="flex justify-between text-xs font-semibold text-gray-600 mb-1.5">
                                                    <span>Emergency Bed Occupancy</span>
                                                    <span>{available} Available / {total} Total ({percent}%)</span>
                                                </div>
                                                <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                                                    <div className={`${barColor} h-2 rounded-full transition-all duration-1000 ease-out`} style={{ width: `${percent}%` }}></div>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })
                            )}
                        </div>
                    </Card>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default AdminDashboard;