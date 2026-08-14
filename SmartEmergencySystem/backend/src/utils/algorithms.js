// src/utils/algorithms.js

// 1. Sorts incoming emergencies strictly by Patient Condition & Priority (Critical > High > Medium > Low)
exports.prioritizeEmergencies = (emergenciesList) => {
    const urgencyWeight = {
        'CRITICAL': 4,
        'HIGH': 3,
        'MEDIUM': 2,
        'LOW': 1
    };

    return emergenciesList.sort((a, b) => {
        // Evaluate condition first, fallback to priority weight
        const scoreA = urgencyWeight[String(a.patient_condition).toUpperCase()] || urgencyWeight[String(a.priority).toUpperCase()] || 1;
        const scoreB = urgencyWeight[String(b.patient_condition).toUpperCase()] || urgencyWeight[String(b.priority).toUpperCase()] || 1;
        
        if (scoreA !== scoreB) {
            return scoreB - scoreA; // Highest severity first
        }
        // FIFO secondary sort for equal conditions
        return new Date(a.requested_at) - new Date(b.requested_at);
    });
};

// 2. Haversine formula to calculate straight-line distance
exports.calculateShortestPath = (ambulanceCoords, patientCoords) => {
    const R = 6371; // Radius of the Earth in km
    const dLat = (patientCoords.lat - ambulanceCoords.lat) * (Math.PI / 180);
    const dLon = (patientCoords.lon - ambulanceCoords.lon) * (Math.PI / 180);
    
    const a = 
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(ambulanceCoords.lat * (Math.PI / 180)) * Math.cos(patientCoords.lat * (Math.PI / 180)) * 
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
        
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c; // Distance in kilometers

    return {
        distanceKm: Number(distance.toFixed(2)),
        estimatedTimeMinutes: Math.round((distance / 40) * 60) // Assuming average city speed of 40 km/h
    };
};

// 3. Finds the absolute closest available ambulance from a fleet array
exports.findNearestAmbulance = (patientCoords, ambulanceFleet) => {
    let shortestRoute = null;
    let minDistance = Infinity;

    for (const ambulance of ambulanceFleet) {
        const route = exports.calculateShortestPath(
            { lat: ambulance.latitude, lon: ambulance.longitude },
            patientCoords
        );

        if (route.distanceKm < minDistance) {
            minDistance = route.distanceKm;
            shortestRoute = {
                ambulanceId: ambulance.id,
                ambulanceName: ambulance.name || ambulance.vehicle_number,
                ambulanceLocation: { lat: ambulance.latitude, lon: ambulance.longitude },
                patientLocation: patientCoords,
                ...route
            };
        }
    }

    return shortestRoute;
};