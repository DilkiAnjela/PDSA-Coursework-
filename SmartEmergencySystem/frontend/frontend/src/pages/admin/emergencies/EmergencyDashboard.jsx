import React, { useEffect, useState } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap
} from 'react-leaflet';
import L from 'leaflet';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api from "../../../services/api";

// Fix Leaflet marker icon asset issue in React
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom Hospital Icon (Plus Mark)
const hospitalIcon = L.divIcon({
  className: 'custom-hospital-icon',
  html: `<div style="
    background-color: white; 
    border: 2px solid #2563EB; 
    width: 32px; 
    height: 32px; 
    border-radius: 50%; 
    display: flex; 
    align-items: center; 
    justify-content: center; 
    color: #DC2626; 
    font-size: 24px; 
    font-weight: bold; 
    box-shadow: 0px 3px 6px rgba(0,0,0,0.3);
    line-height: 1;
    padding-bottom: 2px;
  ">+</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16]
});

// Custom Ambulance Icon
const ambulanceIcon = L.divIcon({
  className: 'custom-ambulance-icon',
  html: `<div style="
    background-color: white; 
    border: 2px solid #DC2626; 
    width: 32px; 
    height: 32px; 
    border-radius: 50%; 
    display: flex; 
    align-items: center; 
    justify-content: center; 
    font-size: 16px; 
    box-shadow: 0px 3px 6px rgba(0,0,0,0.3);
  ">🚑</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16]
});

// Custom Patient Icon (Man)
const patientIcon = L.divIcon({
  className: 'custom-patient-icon',
  html: `<div style="
    background-color: white; 
    border: 2px solid #D97706; 
    width: 32px; 
    height: 32px; 
    border-radius: 50%; 
    display: flex; 
    align-items: center; 
    justify-content: center; 
    font-size: 18px; 
    box-shadow: 0px 3px 6px rgba(0,0,0,0.3);
  ">🧍</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16]
});

// --------------------------------------------------
// Automatically fit map to route
// --------------------------------------------------
function MapBounds({ positions }) {
  const map = useMap();

  useEffect(() => {
    if (positions && positions.length > 0) {
      const bounds = L.latLngBounds(positions);

      map.fitBounds(bounds, {
        padding: [40, 40]
      });
    }
  }, [positions, map]);

  return null;
}


export default function EmergencyDashboard() {
  const navigate = useNavigate();

  const [emergencies, setEmergencies] = useState([]);

  // Selected emergency
  const [selectedEmergencyId, setSelectedEmergencyId] = useState(null);

  // Ambulance dispatch information
  const [dispatchRoute, setDispatchRoute] = useState(null);

  // Ambulance -> Patient road
  const [roadRoute, setRoadRoute] = useState([]);

  // Nearest hospital
  const [nearestHospital, setNearestHospital] = useState(null);

  // Patient -> Hospital road
  const [hospitalRoute, setHospitalRoute] = useState([]);

  // Loading states
  const [loadingRouteId, setLoadingRouteId] = useState(null);
  const [loadingHospital, setLoadingHospital] = useState(false);
  const [removingEmergency, setRemovingEmergency] = useState(false);

  const [error, setError] = useState('');


  // --------------------------------------------------
  // Load emergencies
  // --------------------------------------------------
  useEffect(() => {
    fetchPrioritizedEmergencies();
  }, []);


  const fetchPrioritizedEmergencies = async () => {
    try {

      const response = await api.get('/emergencies');

      setEmergencies(response.data);

    } catch (err) {

      setError('Failed to load prioritized emergencies');

    }
  };


  // --------------------------------------------------
  // Get actual shortest road using OSRM
  // --------------------------------------------------
  const getShortestRoadRoute = async (
    startLat,
    startLon,
    endLat,
    endLon
  ) => {

    const url =
      `https://router.project-osrm.org/route/v1/driving/` +
      `${startLon},${startLat};` +
      `${endLon},${endLat}` +
      `?overview=full&geometries=geojson&steps=true`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Failed to get road route');
    }

    const data = await response.json();

    if (!data.routes || data.routes.length === 0) {
      throw new Error('No road route found');
    }

    const route = data.routes[0];

    const coordinates =
      route.geometry.coordinates.map(
        ([longitude, latitude]) => [
          latitude,
          longitude
        ]
      );

    return {
      route,
      coordinates
    };
  };


  // --------------------------------------------------
  // Calculate ambulance shortest road
  // --------------------------------------------------
  const calculateShortestPathRoute = async (item) => {

    setLoadingRouteId(item.id);

    setError('');

    setSelectedEmergencyId(item.id);

    setDispatchRoute(null);

    setRoadRoute([]);

    setNearestHospital(null);

    setHospitalRoute([]);


    try {

      const response = await api.get(
        `/emergencies/${item.id}/optimal-route`
      );

      const dispatchData = response.data;

      const recommended =
        dispatchData.recommendedDispatch;


      const patientLocation =
        dispatchData.patientLocation ||
        recommended.patientLocation;


      const ambulanceLocation =
        recommended.ambulanceLocation;


      if (
        !patientLocation ||
        !ambulanceLocation
      ) {

        throw new Error(
          'Patient or ambulance location is missing'
        );

      }


      const patientLat =
        Number(patientLocation.lat);

      const patientLon =
        Number(patientLocation.lon);

      const ambulanceLat =
        Number(ambulanceLocation.lat);

      const ambulanceLon =
        Number(ambulanceLocation.lon);


      if (
        isNaN(patientLat) ||
        isNaN(patientLon) ||
        isNaN(ambulanceLat) ||
        isNaN(ambulanceLon)
      ) {

        throw new Error(
          'Invalid patient or ambulance coordinates'
        );

      }


      // Actual driving road
      const roadData =
        await getShortestRoadRoute(
          ambulanceLat,
          ambulanceLon,
          patientLat,
          patientLon
        );


      const roadDistanceKm =
        roadData.route.distance / 1000;

      const roadDurationMinutes =
        Math.ceil(
          roadData.route.duration / 60
        );


      setDispatchRoute({

        ...recommended,

        patientLocation,

        ambulanceLocation,

        roadDistanceKm:
          roadDistanceKm.toFixed(2),

        roadDurationMinutes

      });


      setRoadRoute(
        roadData.coordinates
      );


    } catch (err) {

      console.error(err);

      setError(
        err.response?.data?.error ||
        err.message ||
        'Failed to calculate shortest path'
      );

    } finally {

      setLoadingRouteId(null);

    }
  };


  // --------------------------------------------------
  // Find nearest hospital & UPDATE AMBULANCE STATUS
  // --------------------------------------------------
  const sendAmbulance = async () => {

    if (!dispatchRoute?.patientLocation || !selectedEmergencyId) {
      return;
    }


    setLoadingHospital(true);

    setError('');


    try {

      // 1. Fetch hospital details from backend
      const response = await api.get(
        `/emergencies/${selectedEmergencyId}/nearest-hospital`
      );

      const bestHospital = response.data.nearestHospital;

      if (!bestHospital) {
        throw new Error('No nearest hospital found from backend');
      }

      // 2. Extract coordinates safely
      const patientLat = Number(dispatchRoute.patientLocation.lat);
      const patientLon = Number(dispatchRoute.patientLocation.lon);
      const hospitalLat = Number(bestHospital.lat || bestHospital.latitude);
      const hospitalLon = Number(bestHospital.lon || bestHospital.longitude);

      if (isNaN(hospitalLat) || isNaN(hospitalLon)) {
        throw new Error('Invalid hospital coordinates received from backend');
      }

      // 3. Calculate actual driving route for map drawing & distance UI
      const routeData = await getShortestRoadRoute(
        patientLat,
        patientLon,
        hospitalLat,
        hospitalLon
      );

      // 4. Inject formatting properties back into the hospital object for the UI
      bestHospital.lat = hospitalLat;
      bestHospital.lon = hospitalLon;
      bestHospital.roadDistanceKm = (routeData.route.distance / 1000).toFixed(2);
      bestHospital.roadDurationMinutes = Math.ceil(routeData.route.duration / 60);

      // 5. UPDATE AMBULANCE STATUS TO ON_DUTY
      const ambId = dispatchRoute.ambulanceId || dispatchRoute.id;
      if (ambId) {
        try {
          await api.patch(`/ambulances/${ambId}`, {
            status: 'ON_DUTY',
            latitude: dispatchRoute.ambulanceLocation.lat,
            longitude: dispatchRoute.ambulanceLocation.lon
          });
        } catch (patchErr) {
          console.error("Failed to update ambulance status:", patchErr);
        }
      }

      // 6. Update state to trigger render
      setNearestHospital(bestHospital);
      setHospitalRoute(routeData.coordinates || []);

    } catch (err) {

      console.error(
        'Hospital Search Error:',
        err
      );

      setError(
        err.response?.data?.error ||
        err.message ||
        'Failed to find nearest hospital'
      );

    } finally {

      setLoadingHospital(false);

    }
  };


  // --------------------------------------------------
  // Complete / Remove Emergency
  // --------------------------------------------------
  const removeEmergency = async (emergencyId) => {

    if (
      !window.confirm(
        'Are you sure you want to complete and remove this emergency request?'
      )
    ) {
      return;
    }


    setRemovingEmergency(true);

    setError('');


    try {

      await api.delete(
        `/emergencies/${emergencyId}`
      );


      // Remove from current active list
      setEmergencies((prev) =>
        prev.filter(
          (item) =>
            item.id !== emergencyId
        )
      );


      // Clear selected emergency
      if (
        selectedEmergencyId ===
        emergencyId
      ) {

        setSelectedEmergencyId(null);

        setDispatchRoute(null);

        setRoadRoute([]);

        setNearestHospital(null);

        setHospitalRoute([]);

      }


    } catch (err) {

      console.error(err);

      setError(
        err.response?.data?.error ||
        'Failed to remove emergency request'
      );

    } finally {

      setRemovingEmergency(false);

    }
  };


  // --------------------------------------------------
  // UI
  // --------------------------------------------------
  return (

    <div className="p-6 max-w-7xl mx-auto">

      {/* ==================================================
          BACK BUTTON
      ================================================== */}
      <div className="mb-4">
        <button
          onClick={() => navigate('/admin')}
          className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-gray-900 bg-white border border-gray-200 px-4 py-2 rounded-xl shadow-sm transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Admin
        </button>
      </div>

      {/* ==================================================
          HEADER
      ================================================== */}

      <div className="mb-7">

        <h2 className="text-2xl font-bold text-gray-800">

          Emergency Dispatch Center

        </h2>

        <p className="text-sm text-gray-500 mt-1">

          Manage emergency requests and coordinate
          ambulance dispatch.

        </p>

      </div>


      {/* ==================================================
          ERROR
      ================================================== */}

      {error && (

        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6">

          {error}

        </div>

      )}


      {/* ==================================================
          EMERGENCY REQUESTS
      ================================================== */}

      <div className="space-y-5">

        {emergencies.length === 0 ? (

          <div className="bg-white border border-gray-200 rounded-2xl p-10 text-center">

            <p className="text-gray-500">

              No active emergencies found.

            </p>

          </div>

        ) : (

          emergencies.map((item) => {

            const isCritical =
              String(item.priority).toUpperCase() ===
              'CRITICAL';

            const isHigh =
              String(item.priority).toUpperCase() ===
              'HIGH';

            const isSelected =
              selectedEmergencyId ===
              item.id;


            return (

              <div
                key={item.id}
                className={`rounded-2xl border shadow-sm overflow-hidden ${
                  isCritical
                    ? 'border-red-300 bg-red-50/40'
                    : isHigh
                    ? 'border-orange-200 bg-orange-50/30'
                    : 'border-gray-200 bg-white'
                }`}
              >
                

                {/* ==================================================
                    EMERGENCY REQUEST
                ================================================== */}

                <div className="p-5">

                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">

                    <div>

                      <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">

                        {item.request_number}

                      </span>

                      <div className="flex items-center gap-3 mt-1">

                        <h4 className="text-xl font-bold text-gray-900">

                          {item.emergency_type}

                        </h4>

                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                            isCritical
                              ? 'bg-red-600 text-white animate-pulse'
                              : isHigh
                              ? 'bg-orange-500 text-white'
                              : 'bg-blue-500 text-white'
                          }`}
                        >

                          {item.priority}

                        </span>

                      </div>

                    </div>


                    <span className="text-sm text-gray-400">

                      Emergency #{item.id}

                    </span>

                  </div>


                  {/* Emergency information */}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">

                    <div className="bg-white/80 rounded-xl border border-gray-100 p-3">

                      <span className="block text-xs text-gray-400 uppercase">

                        Patient Condition

                      </span>

                      <strong className="text-gray-800">

                        {item.patient_condition}

                      </strong>

                    </div>


                    <div className="bg-white/80 rounded-xl border border-gray-100 p-3">

                      <span className="block text-xs text-gray-400 uppercase">

                        Patients

                      </span>

                      <strong className="text-gray-800">

                        {item.number_of_patients}

                      </strong>

                    </div>


                    <div className="bg-white/80 rounded-xl border border-gray-100 p-3">

                      <span className="block text-xs text-gray-400 uppercase">

                        Emergency Location

                      </span>

                      <strong className="text-gray-800 text-sm">

                        {item.latitude}, {item.longitude}

                      </strong>

                    </div>

                  </div>


                  {/* Calculate button */}

                  {!isSelected && (

                    <button
                      onClick={() =>
                        calculateShortestPathRoute(
                          item
                        )
                      }
                      disabled={
                        loadingRouteId ===
                        item.id
                      }
                      className="mt-5 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl text-sm font-semibold transition shadow-sm disabled:opacity-50"
                    >

                      {loadingRouteId ===
                      item.id
                        ? 'Finding Shortest Road...'
                        : 'Calculate Shortest Path'}

                    </button>

                  )}

                </div>


                {/* ==================================================
                    CALCULATION RESULT BELOW REQUEST
                ================================================== */}

                {isSelected &&
                  dispatchRoute && (

                    <div className="border-t border-gray-200 bg-gray-50 p-5">

                      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">


                        {/* ==================================================
                            LEFT SIDE
                        ================================================== */}

                        <div className="lg:col-span-2 space-y-4">

                          {/* Ambulance calculation */}

                          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">

                            <div className="flex items-center gap-3 mb-5">

                              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-xl">

                                🚑

                              </div>

                              <div>

                                <h3 className="font-bold text-gray-900">

                                  Ambulance Dispatch

                                </h3>

                                <p className="text-xs text-gray-500">

                                  Shortest driving route calculated

                                </p>

                              </div>

                            </div>


                            {/* Nearest ambulance label update */}

                            <div className="mb-4">

                              <span className="text-xs text-gray-400 uppercase font-semibold">

                                Nearest Available Ambulance

                              </span>

                              <p className="text-lg font-bold text-gray-900">

                                {dispatchRoute.ambulanceName ||
                                  dispatchRoute.name ||
                                  'Ambulance'}

                              </p>

                            </div>


                            {/* Distance and time */}

                            <div className="grid grid-cols-2 gap-3">

                              <div className="bg-green-50 border border-green-100 rounded-xl p-3">

                                <span className="text-xs text-green-600 font-semibold">

                                  ROAD DISTANCE

                                </span>

                                <p className="text-xl font-bold text-gray-900">

                                  {dispatchRoute.roadDistanceKm}

                                  {' '}km

                                </p>

                              </div>


                              <div className="bg-orange-50 border border-orange-100 rounded-xl p-3">

                                <span className="text-xs text-orange-600 font-semibold">

                                  TRAVEL TIME

                                </span>

                                <p className="text-xl font-bold text-gray-900">

                                  ~

                                  {dispatchRoute.roadDurationMinutes}

                                  {' '}min

                                </p>

                              </div>

                            </div>


                            {/* Send ambulance */}

                            {!nearestHospital && (

                              <button
                                onClick={
                                  sendAmbulance
                                }
                                disabled={
                                  loadingHospital
                                }
                                className="w-full mt-5 bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-bold text-sm transition shadow-sm disabled:opacity-50"
                              >

                                {loadingHospital
                                  ? 'Dispatching Unit...'
                                  : '🚑 Send Ambulance'}

                              </button>

                            )}

                          </div>


                          {/* ==================================================
                              HOSPITAL RESULT
                          ================================================== */}

                          {nearestHospital && (

                            <div className="bg-white rounded-2xl border border-blue-200 p-5 shadow-sm">

                              <div className="flex items-center gap-3 mb-4">

                                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-xl">

                                  🏥

                                </div>

                                <div>

                                  <span className="text-xs font-bold text-blue-600 uppercase">

                                    Nearest Hospital

                                  </span>

                                  <h3 className="font-bold text-gray-900">

                                    {nearestHospital.name}

                                  </h3>

                                </div>

                              </div>


                              <p className="text-sm text-gray-600 mb-4">

                                {nearestHospital.address}

                              </p>


                              <div className="grid grid-cols-2 gap-3">

                                <div className="bg-blue-50 rounded-xl p-3">

                                  <span className="text-xs text-blue-500 font-semibold">

                                    ROAD DISTANCE

                                  </span>

                                  <p className="text-lg font-bold text-gray-900">

                                    {nearestHospital.roadDistanceKm}

                                    {' '}km

                                  </p>

                                </div>


                                <div className="bg-blue-50 rounded-xl p-3">

                                  <span className="text-xs text-blue-500 font-semibold">

                                    TRAVEL TIME

                                  </span>

                                  <p className="text-lg font-bold text-gray-900">

                                    ~

                                    {nearestHospital.roadDurationMinutes}

                                    {' '}min

                                  </p>

                                </div>

                              </div>


                              {/* Complete and remove */}

                              <button
                                onClick={() =>
                                  removeEmergency(
                                    item.id
                                  )
                                }
                                disabled={
                                  removingEmergency
                                }
                                className="w-full mt-5 bg-gray-800 hover:bg-gray-900 text-white py-3 rounded-xl font-bold text-sm transition disabled:opacity-50"
                              >

                                {removingEmergency
                                  ? 'Completing Emergency...'
                                  : '✓ Complete & Remove Emergency'}

                              </button>

                            </div>

                          )}

                        </div>


                        {/* ==================================================
                            RIGHT SIDE MAP
                        ================================================== */}

                        <div className="lg:col-span-3">

                          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">

                            {/* Map header */}

                            <div className="px-4 py-3 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">

                              <div>

                                <h3 className="font-bold text-gray-900">

                                  Route Map

                                </h3>

                                <p className="text-xs text-gray-500">

                                  {nearestHospital
                                    ? 'Ambulance → Patient → Hospital'
                                    : 'Ambulance → Patient'}

                                </p>

                              </div>


                              <div className="flex items-center gap-3 text-xs">

                                <span className="flex items-center gap-1">

                                  <span className="w-3 h-3 bg-red-600 rounded-full"></span>

                                  Ambulance

                                </span>


                                {nearestHospital && (

                                  <span className="flex items-center gap-1">

                                    <span className="w-3 h-3 bg-blue-600 rounded-full"></span>

                                    Hospital

                                  </span>

                                )}

                              </div>

                            </div>


                            {/* Map */}

                            <div className="h-[450px]">

                              <MapContainer
                                center={[
                                  Number(
                                    dispatchRoute.patientLocation.lat
                                  ),
                                  Number(
                                    dispatchRoute.patientLocation.lon
                                  )
                                ]}
                                zoom={13}
                                style={{
                                  height: '100%',
                                  width: '100%'
                                }}
                              >

                                <TileLayer
                                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                />


                                {/* Ambulance marker */}

                                <Marker
                                  position={[
                                    Number(
                                      dispatchRoute.ambulanceLocation.lat
                                    ),
                                    Number(
                                      dispatchRoute.ambulanceLocation.lon
                                    )
                                  ]}
                                  icon={ambulanceIcon}
                                >

                                  <Popup>

                                    <strong>

                                      🚑 Ambulance

                                    </strong>

                                    <br />

                                    {dispatchRoute.ambulanceName}

                                  </Popup>

                                </Marker>


                                {/* Patient marker */}

                                <Marker
                                  position={[
                                    Number(
                                      dispatchRoute.patientLocation.lat
                                    ),
                                    Number(
                                      dispatchRoute.patientLocation.lon
                                    )
                                  ]}
                                  icon={patientIcon}
                                >

                                  <Popup>

                                    <strong>

                                      🚨 Emergency Location

                                    </strong>

                                  </Popup>

                                </Marker>


                                {/* Ambulance -> Patient */}

                                {roadRoute.length > 0 && (

                                  <Polyline
                                    positions={
                                      roadRoute
                                    }
                                    pathOptions={{
                                      color: 'red',
                                      weight: 6,
                                      opacity: 0.85
                                    }}
                                  />

                                )}


                                {/* Hospital marker with Custom Icon */}

                                {nearestHospital && (

                                  <Marker
                                    position={[
                                      nearestHospital.lat,
                                      nearestHospital.lon
                                    ]}
                                    icon={hospitalIcon}
                                  >

                                    <Popup>

                                      <strong>

                                        🏥 {nearestHospital.name}

                                      </strong>

                                      <br />

                                      {nearestHospital.address}

                                    </Popup>

                                  </Marker>

                                )}


                                {/* Patient -> Hospital */}

                                {hospitalRoute.length > 0 && (

                                  <Polyline
                                    positions={
                                      hospitalRoute
                                    }
                                    pathOptions={{
                                      color: 'blue',
                                      weight: 6,
                                      opacity: 0.85,
                                      dashArray: '10, 10'
                                    }}
                                  />

                                )}


                                {/* Fit map to route */}

                                <MapBounds
                                  positions={[
                                    ...roadRoute,
                                    ...hospitalRoute
                                  ]}
                                />

                              </MapContainer>

                            </div>

                          </div>

                        </div>

                      </div>

                    </div>

                  )}

              </div>

            );

          })

        )}

      </div>

    </div>

  );
}