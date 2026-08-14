import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { PageHeader } from '../../components/PageHeader';
import { Input } from '../../components/Input';
import { Select } from '../../components/Select';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { LocationPicker } from '../../components/LocationPicker';
import { emergencyService } from '../../services/emergencyService';

export const EmergencyRequest = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    emergency_type: 'ACCIDENT',
    patient_condition: 'CRITICAL',
    number_of_patients: 1,
    latitude: '',
    longitude: '',
    additional_info: '',
    hospital_preference: 'NEAREST'
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await emergencyService.createEmergencyRequest(formData);
      alert('Emergency Request Submitted! Tracking ID assigned.');
      navigate('/citizen');
    } catch (err) {
      console.error(err);
      alert('Failed to submit emergency request.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <div className="mb-6">
        <Button 
          type="button" 
          variant="outline" 
          onClick={() => navigate('/citizen')}
          className="inline-flex items-center"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Citizen Home
        </Button>
      </div>
      <PageHeader title="New Emergency Request" subtitle="Fill in details to trigger immediate dispatch." />
      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Select label="Emergency Type" options={[{value:'ACCIDENT',label:'Accident'},{value:'MEDICAL',label:'Medical'},{value:'CARDIAC',label:'Cardiac'},{value:'FIRE',label:'Fire'},{value:'TRAUMA',label:'Trauma'}]} value={formData.emergency_type} onChange={(e) => setFormData({...formData, emergency_type: e.target.value})} />
            <Select label="Patient Condition" options={[{value:'CRITICAL',label:'Critical'},{value:'HIGH',label:'High'},{value:'MEDIUM',label:'Medium'},{value:'LOW',label:'Low'}]} value={formData.patient_condition} onChange={(e) => setFormData({...formData, patient_condition: e.target.value})} />
          </div>
          
          <Input label="Number of Patients" type="number" min="1" value={formData.number_of_patients} onChange={(e) => setFormData({...formData, number_of_patients: e.target.value})} />
          
          <LocationPicker lat={formData.latitude} lng={formData.longitude} onChange={(field, val) => {
            const mappedField = field === 'lat' ? 'latitude' : field === 'lng' ? 'longitude' : field;
            setFormData({...formData, [mappedField]: val});
          }} />
          
          <Input label="Additional Information" value={formData.additional_info} onChange={(e) => setFormData({...formData, additional_info: e.target.value})} />
          
          <Button type="submit" variant="danger" className="w-full font-bold" isLoading={isLoading}>
            <ShieldAlert className="mr-2" /> SUBMIT EMERGENCY REQUEST
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default EmergencyRequest;