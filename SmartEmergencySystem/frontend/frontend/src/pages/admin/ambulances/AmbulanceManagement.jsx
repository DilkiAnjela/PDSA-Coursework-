import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../../../layouts/DashboardLayout';
import { Card } from '../../../components/Card';
import { Button } from '../../../components/Button';
import { StatusBadge } from '../../../components/StatusBadge';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api from '../../../services/api';

export const AmbulanceManagement = () => {
  const navigate = useNavigate();
  const [ambulances, setAmbulances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAmbulances();
  }, []);

  const fetchAmbulances = async () => {
    try {
      const response = await api.get('/ambulances');
      setAmbulances(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch ambulance details');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, newStatus, lat, lon) => {
    try {
      await api.patch(`/ambulances/${id}`, {
        status: newStatus,
        latitude: lat,
        longitude: lon
      });
      
      // Update local state instantly so the UI reflects the change
      setAmbulances((prev) =>
        prev.map((amb) => (amb.id === id ? { ...amb, status: newStatus } : amb))
      );
    } catch (err) {
      console.error(err);
      alert('Failed to update ambulance status');
    }
  };

  const handleRemove = async (id) => {
    if (!window.confirm('Are you sure you want to remove this ambulance from the fleet?')) {
      return;
    }
    
    try {
      await api.delete(`/ambulances/${id}`);
      
      // Remove from local state
      setAmbulances((prev) => prev.filter((amb) => amb.id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to remove ambulance');
    }
  };

  return (
    <DashboardLayout role="DISPATCHER">
      <div className="mb-4">
        <Button 
          type="button" 
          variant="outline" 
          onClick={() => navigate('/admin')}
          className="inline-flex items-center"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Admin
        </Button>
      </div>

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Ambulance Fleet</h1>
        <Button onClick={() => navigate('/admin/ambulances/add')}>+ Add Ambulance</Button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      <Card>
        {loading ? (
          <div className="p-6 text-center text-gray-500">Loading fleet data...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-gray-500 border-b">
                <tr>
                  <th className="pb-3">Ambulance No.</th>
                  <th className="pb-3">Type</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {ambulances.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="py-6 text-center text-gray-500">
                      No ambulances registered yet.
                    </td>
                  </tr>
                ) : (
                  ambulances.map((a) => (
                    <tr key={a.id} className="hover:bg-gray-50">
                      <td className="py-3 font-semibold">{a.ambulance_number || a.id}</td>
                      <td className="py-3">{a.ambulance_type || a.type}</td>
                      <td className="py-3">
                        <StatusBadge status={a.status} />
                      </td>
                      <td className="py-3 flex gap-2 items-center">
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => handleUpdateStatus(a.id, 'AVAILABLE', a.latitude, a.longitude)}
                        >
                          Set Available
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => handleUpdateStatus(a.id, 'MAINTENANCE', a.latitude, a.longitude)}
                        >
                          Set Repair
                        </Button>
                        <Button 
                          size="sm" 
                          className="bg-red-600 hover:bg-red-700 text-white border-none" 
                          onClick={() => handleRemove(a.id)}
                        >
                          Remove
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </DashboardLayout>
  );
};

export default AmbulanceManagement;