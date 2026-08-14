const db = require('../config/db');

exports.getAllAmbulances = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM ambulances');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: 'Database error: ' + error.message });
    }
};

// Controller to handle the AddAmbulance form submission with field mapping and safe length truncation
exports.createAmbulance = async (req, res) => {
    try {
        const rawAmbulanceNumber = req.body.ambulance_number || req.body.ambulanceNumber;
        const rawRegistrationNumber = req.body.registration_number || req.body.registrationNumber;
        const rawAmbulanceType = req.body.ambulance_type || req.body.ambulanceType;
        const rawEquipmentLevel = req.body.equipment_level || req.body.equipmentLevel;
        const rawLatitude = req.body.latitude;
        const rawLongitude = req.body.longitude;
        const rawStatus = req.body.status;

        const ambulance_number = rawAmbulanceNumber ? String(rawAmbulanceNumber).trim().substring(0, 50) : null;
        const registration_number = rawRegistrationNumber ? String(rawRegistrationNumber).trim().substring(0, 50) : null;
        const ambulance_type = rawAmbulanceType ? String(rawAmbulanceType).trim().substring(0, 50) : 'Advanced Life Support (ALS)';
        const equipment_level = rawEquipmentLevel ? String(rawEquipmentLevel).trim().substring(0, 50) : 'Advanced';
        
        const latitude = (rawLatitude !== '' && rawLatitude !== undefined && rawLatitude !== null) ? parseFloat(rawLatitude) : null;
        const longitude = (rawLongitude !== '' && rawLongitude !== undefined && rawLongitude !== null) ? parseFloat(rawLongitude) : null;
        
        const statusMap = {
            'Available': 'AVAILABLE',
            'Busy': 'BUSY',
            'Maintenance': 'MAINTENANCE'
        };
        const cleanStatus = rawStatus ? (statusMap[rawStatus] || String(rawStatus).toUpperCase()) : 'AVAILABLE';

        const [result] = await db.query(
            `INSERT INTO ambulances 
            (ambulance_number, registration_number, ambulance_type, equipment_level, latitude, longitude, status, created_at, updated_at) 
            VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
            [
                ambulance_number, 
                registration_number, 
                ambulance_type, 
                equipment_level, 
                latitude, 
                longitude, 
                cleanStatus
            ]
        );

        res.status(201).json({ 
            message: 'Ambulance added successfully', 
            id: result.insertId 
        });
    } catch (error) {
        console.error("Error adding ambulance:", error);
        res.status(500).json({ error: 'Failed to add ambulance: ' + (error.sqlMessage || error.message) });
    }
};

exports.updateAmbulanceStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, latitude, longitude } = req.body;
        
        await db.query(
            'UPDATE ambulances SET status = ?, latitude = ?, longitude = ?, updated_at = NOW() WHERE id = ?',
            [status, latitude, longitude, id]
        );
        
        res.json({ message: 'Ambulance status updated successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update ambulance: ' + error.message });
    }
};