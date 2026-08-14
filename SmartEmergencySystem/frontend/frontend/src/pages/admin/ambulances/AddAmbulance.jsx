import React, { useState } from 'react';
import { DashboardLayout } from '../../../layouts/DashboardLayout';
import { Card } from '../../../components/Card';
import { Input } from '../../../components/Input';
import { Select } from '../../../components/Select';
import { Button } from '../../../components/Button';
import api from "../../../services/api";

export const AddAmbulance = () => {
  const [formData, setFormData] = useState({
    ambulance_number: '',
    registration_number: '',
    ambulance_type: 'ALS', // Reverted to your original expected values
    equipment_level: 'Standard', 
    latitude: '',
    longitude: '',
    status: 'AVAILABLE'
  });

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      await api.post('/ambulances', formData); 
      
      setMessage('Ambulance registered successfully!');
      
      // Clear the form after success
      setFormData({
        ambulance_number: '',
        registration_number: '',
        ambulance_type: 'ALS',
        equipment_level: 'Standard',
        latitude: '',
        longitude: '',
        status: 'AVAILABLE'
      });
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to save ambulance. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="DISPATCHER">
      <h1 className="text-2xl font-bold mb-6">Register New Ambulance</h1>
      
      {/* Success Message */}
      {message && (
        <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-lg mb-6 max-w-xl">
          {message}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6 max-w-xl">
          {error}
        </div>
      )}

      <Card className="max-w-xl">
        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* Ambulance Number & Registration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input 
              label="Ambulance Number" 
              placeholder="e.g., AMB-01" 
              name="ambulance_number" 
              value={formData.ambulance_number}
              onChange={handleChange}
              required
            />
            <Input 
              label="Registration Number" 
              placeholder="e.g., WP-CBA-1234" 
              name="registration_number" 
              value={formData.registration_number}
              onChange={handleChange}
              required
            />
          </div>

          {/* Type & Equipment Level */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select 
              label="Ambulance Type" 
              name="ambulance_type"
              value={formData.ambulance_type}
              onChange={handleChange}
              options={[
                { value: 'ALS', label: 'Advanced Life Support (ALS)' },
                { value: 'BLS', label: 'Basic Life Support (BLS)' }
              ]} 
            />
            <Select 
              label="Equipment Level" 
              name="equipment_level"
              value={formData.equipment_level}
              onChange={handleChange}
              options={[
                { value: 'Standard', label: 'Standard' },
                { value: 'Advanced', label: 'Advanced' },
                { value: 'Specialized', label: 'Specialized' }
              ]} 
            />
          </div>

          {/* Coordinates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input 
              label="Latitude" 
              placeholder="e.g., 6.9271" 
              name="latitude" 
              type="number" 
              step="any"
              value={formData.latitude}
              onChange={handleChange}
            />
            <Input 
              label="Longitude" 
              placeholder="e.g., 79.8612" 
              name="longitude" 
              type="number" 
              step="any"
              value={formData.longitude}
              onChange={handleChange}
            />
          </div>

          {/* Status */}
          <Select 
            label="Status" 
            name="status"
            value={formData.status}
            onChange={handleChange}
            options={[
              { value: 'AVAILABLE', label: 'Available' },
              { value: 'MAINTENANCE', label: 'In Maintenance' },
              { value: 'OUT_OF_SERVICE', label: 'Out of Service' }
            ]} 
          />

          <Button type="submit" className="w-full mt-6" disabled={loading}>
            {loading ? 'Saving...' : 'Save Ambulance'}
          </Button>
        </form>
      </Card>
    </DashboardLayout>
  );
};