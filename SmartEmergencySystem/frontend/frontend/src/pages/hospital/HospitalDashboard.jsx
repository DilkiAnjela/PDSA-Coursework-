import React, { useEffect, useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/Card';
import { StatusBadge } from '../../components/StatusBadge';
import { Input } from '../../components/Input';
import { Select } from '../../components/Select';
import { Button } from '../../components/Button';
import api from '../../services/api';

// Sub-component to manage individual hospital state
const EditableHospitalCard = ({ hospital, onUpdate }) => {
  const [status, setStatus] = useState(hospital.status || 'AVAILABLE');
  const [emergencyBeds, setEmergencyBeds] = useState(hospital.available_emergency_beds || 0);
  const [icuBeds, setIcuBeds] = useState(hospital.available_icu_beds || 0);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    await onUpdate(hospital.id, {
      status,
      available_emergency_beds: parseInt(emergencyBeds, 10),
      available_icu_beds: parseInt(icuBeds, 10)
    });
    setLoading(false);
  };

  return (
    <Card className="mb-6">
      <h2 className="text-xl font-bold mb-4">{hospital.name}</h2>
      <p className="text-sm text-gray-500 mb-6">{hospital.address}</p>

      <div className="grid md:grid-cols-3 gap-6 mb-6">
        {/* Emergency Beds Update */}
        <div className="bg-blue-50/50 border border-blue-100 p-4 rounded-xl">
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Emergency Beds Available
          </label>
          <div className="flex items-center gap-3">
            <Input
              type="number"
              value={emergencyBeds}
              onChange={(e) => setEmergencyBeds(e.target.value)}
              className="w-24 bg-white"
              min="0"
              max={hospital.emergency_capacity || 100}
            />
            <span className="text-lg font-bold text-gray-400">
              / {hospital.emergency_capacity || 0} Total
            </span>
          </div>
        </div>

        {/* ICU Beds Update */}
        <div className="bg-red-50/50 border border-red-100 p-4 rounded-xl">
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            ICU Capacity Available
          </label>
          <div className="flex items-center gap-3">
            <Input
              type="number"
              value={icuBeds}
              onChange={(e) => setIcuBeds(e.target.value)}
              className="w-24 bg-white"
              min="0"
              max={hospital.icu_capacity || 100}
            />
            <span className="text-lg font-bold text-gray-400">
              / {hospital.icu_capacity || 0} Total
            </span>
          </div>
        </div>

        {/* Status Update */}
        <div className="bg-gray-50 border border-gray-200 p-4 rounded-xl">
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Hospital Status
          </label>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <Select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                options={[
                  { value: 'AVAILABLE', label: 'Available' },
                  { value: 'BUSY', label: 'Busy' },
                  { value: 'FULL', label: 'Full Capacity' }
                ]}
              />
            </div>
            <StatusBadge status={status} />
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-gray-100">
        <Button onClick={handleSave} disabled={loading} className="px-8">
          {loading ? 'Saving...' : 'Update Details'}
        </Button>
      </div>
    </Card>
  );
};

export const HospitalDashboard = () => {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchHospitals();
  }, []);

  const fetchHospitals = async () => {
    try {
      const response = await api.get('/hospitals');
      setHospitals(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch hospitals data.');
    } finally {
      setLoading(false);
    }
  };

  const updateHospital = async (id, updatedData) => {
    try {
      await api.patch(`/hospitals/${id}`, updatedData);
      
      // Update local state instantly on success
      setHospitals((prev) => 
        prev.map((h) => (h.id === id ? { ...h, ...updatedData } : h))
      );
      
      alert('Hospital records updated successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to update hospital records.');
    }
  };

  return (
    <DashboardLayout role="HOSPITAL">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Hospital Operational Dashboard</h1>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-gray-500 font-medium">Loading hospital data...</p>
      ) : hospitals.length === 0 ? (
        <p className="text-gray-500">No hospitals found.</p>
      ) : (
        hospitals.map((hospital) => (
          <EditableHospitalCard 
            key={hospital.id} 
            hospital={hospital} 
            onUpdate={updateHospital} 
          />
        ))
      )}
    </DashboardLayout>
  );
};