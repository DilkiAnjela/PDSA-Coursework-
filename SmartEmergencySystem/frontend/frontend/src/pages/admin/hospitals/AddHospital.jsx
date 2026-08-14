import React, { useState } from 'react';
import { DashboardLayout } from '../../../layouts/DashboardLayout';
import { Card } from '../../../components/Card';
import { Input } from '../../../components/Input';
import { Select } from '../../../components/Select';
import { Button } from '../../../components/Button';
import api from '../../../services/api';

export const AddHospital = () => {

  const [formData, setFormData] = useState({
    hospitalName: '',
    address: '',
    phone: '',
    latitude: '',
    longitude: '',
    emergencyCapacity: '',
    icuCapacity: '',
    availableEmergencyBeds: '',
    availableICUBeds: '',
    status: 'AVAILABLE',
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');


  // ======================================================
  // HANDLE INPUT CHANGE
  // ======================================================

  const handleChange = (e) => {

    const {
      name,
      value
    } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

  };


  // ======================================================
  // SUBMIT HOSPITAL
  // ======================================================

  const handleSubmit = async (e) => {

    e.preventDefault();

    setMessage('');
    setError('');
    setLoading(true);


    try {

      // Basic validation

      if (!formData.hospitalName.trim()) {
        throw new Error(
          'Hospital name is required.'
        );
      }


      if (
        formData.latitude === '' ||
        formData.longitude === ''
      ) {

        throw new Error(
          'Latitude and longitude are required.'
        );

      }


      const latitude =
        Number(formData.latitude);

      const longitude =
        Number(formData.longitude);


      if (
        isNaN(latitude) ||
        latitude < -90 ||
        latitude > 90
      ) {

        throw new Error(
          'Latitude must be between -90 and 90.'
        );

      }


      if (
        isNaN(longitude) ||
        longitude < -180 ||
        longitude > 180
      ) {

        throw new Error(
          'Longitude must be between -180 and 180.'
        );

      }


      // ==================================================
      // PREPARE API DATA
      // ==================================================

      const hospitalData = {

        hospitalName:
          formData.hospitalName.trim(),

        address:
          formData.address.trim(),

        phone:
          formData.phone.trim(),

        // Keep numeric coordinate values
        latitude: latitude,

        longitude: longitude,

        emergencyCapacity:
          Number(
            formData.emergencyCapacity || 0
          ),

        icuCapacity:
          Number(
            formData.icuCapacity || 0
          ),

        availableEmergencyBeds:
          Number(
            formData.availableEmergencyBeds || 0
          ),

        availableICUBeds:
          Number(
            formData.availableICUBeds || 0
          ),

        status:
          formData.status

      };


      // ==================================================
      // API REQUEST
      // ==================================================

      await api.post(
        '/hospitals',
        hospitalData
      );


      setMessage(
        'Hospital registered successfully!'
      );


      // Clear form

      setFormData({
        hospitalName: '',
        address: '',
        phone: '',
        latitude: '',
        longitude: '',
        emergencyCapacity: '',
        icuCapacity: '',
        availableEmergencyBeds: '',
        availableICUBeds: '',
        status: 'AVAILABLE',
      });


    } catch (err) {

      console.error(
        'Register Hospital Error:',
        err
      );


      setError(
        err.response?.data?.error ||
        err.message ||
        'Failed to register hospital.'
      );

    } finally {

      setLoading(false);

    }
  };


  return (

    <DashboardLayout role="DISPATCHER">

      {/* ==================================================
          PAGE TITLE
      ================================================== */}

      <div className="mb-6">

        <h1 className="text-2xl font-bold text-gray-800">

          Register Hospital

        </h1>

        <p className="text-sm text-gray-500 mt-1">

          Add hospital details, location and bed capacity.

        </p>

      </div>


      <Card className="max-w-3xl">

        <form
          onSubmit={handleSubmit}
          className="space-y-6"
        >


          {/* ==================================================
              SUCCESS MESSAGE
          ================================================== */}

          {message && (

            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">

              {message}

            </div>

          )}


          {/* ==================================================
              ERROR MESSAGE
          ================================================== */}

          {error && (

            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">

              {error}

            </div>

          )}


          {/* ==================================================
              BASIC INFORMATION
          ================================================== */}

          <div>

            <h2 className="text-lg font-semibold text-gray-800 mb-4">

              Hospital Information

            </h2>


            <div className="space-y-4">

              <Input
                label="Hospital Name"
                name="hospitalName"
                value={
                  formData.hospitalName
                }
                onChange={handleChange}
                placeholder="Enter hospital name"
              />


              <Input
                label="Address"
                name="address"
                value={
                  formData.address
                }
                onChange={handleChange}
                placeholder="Enter hospital address"
              />


              <Input
                label="Phone"
                name="phone"
                value={
                  formData.phone
                }
                onChange={handleChange}
                placeholder="Enter hospital phone number"
              />

            </div>

          </div>


          {/* ==================================================
              LOCATION
          ================================================== */}

          <div className="border border-gray-200 rounded-xl p-5 bg-gray-50">

            <div className="mb-4">

              <h2 className="text-lg font-semibold text-gray-800">

                Hospital Location

              </h2>

              <p className="text-xs text-gray-500 mt-1">

                Enter the exact latitude and longitude
                of the hospital.

              </p>

            </div>


            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <Input
                label="Latitude"
                name="latitude"
                type="number"
                step="any"
                value={
                  formData.latitude
                }
                onChange={handleChange}
                placeholder="Example: 6.9271"
              />


              <Input
                label="Longitude"
                name="longitude"
                type="number"
                step="any"
                value={
                  formData.longitude
                }
                onChange={handleChange}
                placeholder="Example: 79.8612"
              />

            </div>


            {/* Coordinate preview */}

            {formData.latitude !== '' &&
              formData.longitude !== '' && (

                <div className="mt-4 bg-white border border-gray-200 rounded-lg px-4 py-3">

                  <span className="text-xs text-gray-500 block">

                    Hospital Coordinates

                  </span>

                  <span className="text-sm font-semibold text-gray-800">

                    {formData.latitude},
                    {' '}
                    {formData.longitude}

                  </span>

                </div>

              )}

          </div>


          {/* ==================================================
              BED CAPACITY
          ================================================== */}

          <div>

            <h2 className="text-lg font-semibold text-gray-800 mb-4">

              Bed Capacity

            </h2>


            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              {/* Emergency Capacity */}

              <Input
                label="Emergency Capacity"
                name="emergencyCapacity"
                type="number"
                min="0"
                value={
                  formData.emergencyCapacity
                }
                onChange={handleChange}
                placeholder="Total emergency beds"
              />


              {/* ICU Capacity */}

              <Input
                label="ICU Capacity"
                name="icuCapacity"
                type="number"
                min="0"
                value={
                  formData.icuCapacity
                }
                onChange={handleChange}
                placeholder="Total ICU beds"
              />


              {/* Available Emergency Beds */}

              <Input
                label="Available Emergency Beds"
                name="availableEmergencyBeds"
                type="number"
                min="0"
                value={
                  formData.availableEmergencyBeds
                }
                onChange={handleChange}
                placeholder="Available emergency beds"
              />


              {/* Available ICU Beds */}

              <Input
                label="Available ICU Beds"
                name="availableICUBeds"
                type="number"
                min="0"
                value={
                  formData.availableICUBeds
                }
                onChange={handleChange}
                placeholder="Available ICU beds"
              />

            </div>

          </div>


          {/* ==================================================
              STATUS
          ================================================== */}

          <div>

            <Select
              label="Hospital Status"
              name="status"
              value={
                formData.status
              }
              onChange={handleChange}
              options={[
                {
                  value: 'AVAILABLE',
                  label: 'Available'
                },
                {
                  value: 'BUSY',
                  label: 'Busy'
                },
                {
                  value: 'CRITICAL',
                  label: 'Critical'
                },
              ]}
            />

          </div>


          {/* ==================================================
              SAVE BUTTON
          ================================================== */}

          <Button
            type="submit"
            disabled={loading}
            className="w-full"
          >

            {loading
              ? 'Registering Hospital...'
              : 'Save Hospital'}

          </Button>

        </form>

      </Card>

    </DashboardLayout>

  );
};


export default AddHospital;