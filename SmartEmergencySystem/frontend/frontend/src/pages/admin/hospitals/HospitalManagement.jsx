import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { DashboardLayout } from '../../../layouts/DashboardLayout';
import { Card } from '../../../components/Card';
import { Button } from '../../../components/Button';
import { StatusBadge } from '../../../components/StatusBadge';
import api from '../../../services/api';

export const HospitalManagement = () => {
  const navigate = useNavigate();
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Edit Mode State
  const [editingId, setEditingId] = useState(null);
  const [editFormData, setEditFormData] = useState({});

  useEffect(() => {
    fetchHospitals();
  }, []);

  const fetchHospitals = async () => {
    try {
      const response = await api.get('/hospitals');
      setHospitals(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch hospital network data.');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (id) => {
    if (!window.confirm('Are you sure you want to remove this hospital from the network?')) {
      return;
    }
    
    try {
      await api.delete(`/hospitals/${id}`);
      setHospitals((prev) => prev.filter((h) => h.id !== id));
    } catch (err) {
      console.error(err);
      alert('Failed to remove hospital');
    }
  };

  const handleEditClick = (hospital) => {
    setEditingId(hospital.id);
    setEditFormData({ ...hospital });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditFormData({});
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveEdit = async (id) => {
    try {
      // NOTE: Ensure you have a generic PATCH /hospitals/:id route in your backend to accept all these fields
      await api.patch(`/hospitals/${id}`, {
        name: editFormData.name,
        address: editFormData.address,
        phone: editFormData.phone,
        latitude: parseFloat(editFormData.latitude),
        longitude: parseFloat(editFormData.longitude),
        emergency_capacity: parseInt(editFormData.emergency_capacity, 10),
        icu_capacity: parseInt(editFormData.icu_capacity, 10),
        available_emergency_beds: parseInt(editFormData.available_emergency_beds, 10),
        available_icu_beds: parseInt(editFormData.available_icu_beds, 10),
        status: editFormData.status
      });

      setHospitals((prev) =>
        prev.map((h) => (h.id === id ? { ...h, ...editFormData } : h))
      );
      setEditingId(null);
    } catch (err) {
      console.error(err);
      alert('Failed to update hospital details');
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
        <h1 className="text-2xl font-bold text-gray-800">Hospital Network</h1>
        <Button onClick={() => navigate('/admin/hospitals/add')}>+ Register Hospital</Button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      <Card>
        {loading ? (
          <div className="p-6 text-center text-gray-500 animate-pulse">Loading hospital network...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-gray-500 border-b bg-gray-50">
                <tr>
                  <th className="pb-3 pt-3 px-4">Name & Status</th>
                  <th className="pb-3 pt-3 px-4">Contact & Address</th>
                  <th className="pb-3 pt-3 px-4">Location (Lat, Lon)</th>
                  <th className="pb-3 pt-3 px-4 text-center">Emergency Beds</th>
                  <th className="pb-3 pt-3 px-4 text-center">ICU Beds</th>
                  <th className="pb-3 pt-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {hospitals.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-6 text-center text-gray-500">
                      No hospitals registered in the network.
                    </td>
                  </tr>
                ) : (
                  hospitals.map((h) => {
                    const isEditing = editingId === h.id;

                    return (
                      <tr key={h.id} className="hover:bg-gray-50 transition-colors">
                        
                        {/* Name & Status */}
                        <td className="py-4 px-4 align-top">
                          {isEditing ? (
                            <div className="space-y-2">
                              <input 
                                name="name" 
                                value={editFormData.name || ''} 
                                onChange={handleInputChange} 
                                className="border border-gray-300 rounded px-2 py-1 text-sm w-full" 
                                placeholder="Hospital Name" 
                              />
                              <select 
                                name="status" 
                                value={editFormData.status || 'AVAILABLE'} 
                                onChange={handleInputChange} 
                                className="border border-gray-300 rounded px-2 py-1 text-sm w-full"
                              >
                                <option value="AVAILABLE">AVAILABLE</option>
                                <option value="BUSY">BUSY</option>
                                <option value="FULL">FULL</option>
                              </select>
                            </div>
                          ) : (
                            <div>
                              <p className="font-semibold text-gray-900">{h.name}</p>
                              <div className="mt-2"><StatusBadge status={h.status} /></div>
                            </div>
                          )}
                        </td>

                        {/* Contact & Address */}
                        <td className="py-4 px-4 align-top">
                          {isEditing ? (
                            <div className="space-y-2">
                              <input 
                                name="phone" 
                                value={editFormData.phone || ''} 
                                onChange={handleInputChange} 
                                className="border border-gray-300 rounded px-2 py-1 text-sm w-full" 
                                placeholder="Phone Number" 
                              />
                              <input 
                                name="address" 
                                value={editFormData.address || ''} 
                                onChange={handleInputChange} 
                                className="border border-gray-300 rounded px-2 py-1 text-sm w-full" 
                                placeholder="Address" 
                              />
                            </div>
                          ) : (
                            <div>
                              <p className="text-gray-900">{h.phone || 'N/A'}</p>
                              <p className="text-xs text-gray-500 truncate max-w-[150px]">{h.address || 'Address not provided'}</p>
                            </div>
                          )}
                        </td>

                        {/* Location */}
                        <td className="py-4 px-4 align-top">
                          {isEditing ? (
                            <div className="space-y-2 flex flex-col">
                              <div className="flex items-center gap-1">
                                <span className="text-xs text-gray-400 w-6">Lat:</span>
                                <input 
                                  name="latitude" 
                                  type="number"
                                  step="any"
                                  value={editFormData.latitude || ''} 
                                  onChange={handleInputChange} 
                                  className="border border-gray-300 rounded px-2 py-1 text-sm w-full" 
                                />
                              </div>
                              <div className="flex items-center gap-1">
                                <span className="text-xs text-gray-400 w-6">Lon:</span>
                                <input 
                                  name="longitude" 
                                  type="number"
                                  step="any"
                                  value={editFormData.longitude || ''} 
                                  onChange={handleInputChange} 
                                  className="border border-gray-300 rounded px-2 py-1 text-sm w-full" 
                                />
                              </div>
                            </div>
                          ) : (
                            <div className="text-xs text-gray-600">
                              <p>Lat: <span className="font-mono">{h.latitude}</span></p>
                              <p>Lon: <span className="font-mono">{h.longitude}</span></p>
                            </div>
                          )}
                        </td>

                        {/* Emergency Beds */}
                        <td className="py-4 px-4 align-top text-center">
                          {isEditing ? (
                            <div className="flex items-center justify-center gap-1">
                              <input 
                                name="available_emergency_beds" 
                                type="number"
                                value={editFormData.available_emergency_beds || 0} 
                                onChange={handleInputChange} 
                                className="border border-gray-300 rounded px-1 py-1 text-sm w-16 text-center" 
                                title="Available"
                              />
                              <span className="text-gray-400">/</span>
                              <input 
                                name="emergency_capacity" 
                                type="number"
                                value={editFormData.emergency_capacity || 0} 
                                onChange={handleInputChange} 
                                className="border border-gray-300 rounded px-1 py-1 text-sm w-16 text-center" 
                                title="Total Capacity"
                              />
                            </div>
                          ) : (
                            <div>
                              <span className="font-bold text-gray-700">{h.available_emergency_beds || 0}</span>
                              <span className="text-gray-400 text-xs"> / {h.emergency_capacity || 0}</span>
                            </div>
                          )}
                        </td>

                        {/* ICU Beds */}
                        <td className="py-4 px-4 align-top text-center">
                          {isEditing ? (
                            <div className="flex items-center justify-center gap-1">
                              <input 
                                name="available_icu_beds" 
                                type="number"
                                value={editFormData.available_icu_beds || 0} 
                                onChange={handleInputChange} 
                                className="border border-gray-300 rounded px-1 py-1 text-sm w-16 text-center" 
                                title="Available"
                              />
                              <span className="text-gray-400">/</span>
                              <input 
                                name="icu_capacity" 
                                type="number"
                                value={editFormData.icu_capacity || 0} 
                                onChange={handleInputChange} 
                                className="border border-gray-300 rounded px-1 py-1 text-sm w-16 text-center" 
                                title="Total Capacity"
                              />
                            </div>
                          ) : (
                            <div>
                              <span className="font-bold text-gray-700">{h.available_icu_beds || 0}</span>
                              <span className="text-gray-400 text-xs"> / {h.icu_capacity || 0}</span>
                            </div>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="py-4 px-4 align-top text-right space-y-2">
                          {isEditing ? (
                            <div className="flex flex-col items-end gap-2">
                              <Button 
                                size="sm" 
                                className="w-full bg-green-600 hover:bg-green-700 text-white border-none"
                                onClick={() => handleSaveEdit(h.id)}
                              >
                                Save
                              </Button>
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="w-full"
                                onClick={handleCancelEdit}
                              >
                                Cancel
                              </Button>
                            </div>
                          ) : (
                            <div className="flex flex-col items-end gap-2">
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="w-full"
                                onClick={() => handleEditClick(h)}
                              >
                                Update
                              </Button>
                              <Button 
                                size="sm" 
                                className="w-full bg-red-600 hover:bg-red-700 text-white border-none"
                                onClick={() => handleRemove(h.id)}
                              >
                                Remove
                              </Button>
                            </div>
                          )}
                        </td>

                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </DashboardLayout>
  );
};

export default HospitalManagement;