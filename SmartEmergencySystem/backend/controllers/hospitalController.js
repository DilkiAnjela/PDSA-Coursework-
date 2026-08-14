const db = require('../config/db');


// ======================================================
// GET ALL HOSPITALS
// ======================================================

exports.getAllHospitals = async (req, res) => {
    try {

        const [rows] = await db.query(
            'SELECT * FROM hospitals'
        );

        res.json(rows);

    } catch (error) {

        console.error(
            'Get Hospitals Error:',
            error.message
        );

        res.status(500).json({
            error: 'Database error: ' + error.message,
            message: 'Database error: ' + error.message
        });
    }
};


// ======================================================
// CREATE / REGISTER HOSPITAL
// ======================================================

exports.createHospital = async (req, res) => {
    try {

        console.log(
            'Incoming Hospital Payload:',
            req.body
        );


        // ==================================================
        // GET FORM DATA
        // ==================================================

        const hospitalName =
            req.body.hospitalName ||
            req.body.name;

        const address =
            req.body.address ||
            '';

        const phone =
            req.body.phone ||
            '';

        const latitude =
            req.body.latitude;

        const longitude =
            req.body.longitude;

        const emergencyCapacity =
            req.body.emergencyCapacity ||
            req.body.capacity ||
            0;

        const icuCapacity =
            req.body.icuCapacity ||
            0;

        const availableEmergencyBeds =
            req.body.availableEmergencyBeds !== undefined
                ? req.body.availableEmergencyBeds
                : emergencyCapacity;

        const availableICUBeds =
            req.body.availableICUBeds !== undefined
                ? req.body.availableICUBeds
                : icuCapacity;

        const status =
            req.body.status ||
            'AVAILABLE';


        // ==================================================
        // VALIDATE HOSPITAL NAME
        // ==================================================

        if (!hospitalName) {

            return res.status(400).json({
                error: 'Hospital name is required',
                message: 'Hospital name is required'
            });

        }


        // ==================================================
        // VALIDATE LATITUDE
        // ==================================================

        if (
            latitude === undefined ||
            latitude === null ||
            latitude === ''
        ) {

            return res.status(400).json({
                error: 'Latitude is required',
                message: 'Latitude is required'
            });

        }


        // ==================================================
        // VALIDATE LONGITUDE
        // ==================================================

        if (
            longitude === undefined ||
            longitude === null ||
            longitude === ''
        ) {

            return res.status(400).json({
                error: 'Longitude is required',
                message: 'Longitude is required'
            });

        }


        // ==================================================
        // CONVERT COORDINATES TO NUMBERS
        // ==================================================

        const latitudeValue =
            Number(latitude);

        const longitudeValue =
            Number(longitude);


        // ==================================================
        // VALIDATE LATITUDE
        // ==================================================

        if (
            isNaN(latitudeValue) ||
            latitudeValue < -90 ||
            latitudeValue > 90
        ) {

            return res.status(400).json({
                error: 'Invalid latitude',
                message: 'Latitude must be between -90 and 90'
            });

        }


        // ==================================================
        // VALIDATE LONGITUDE
        // ==================================================

        if (
            isNaN(longitudeValue) ||
            longitudeValue < -180 ||
            longitudeValue > 180
        ) {

            return res.status(400).json({
                error: 'Invalid longitude',
                message: 'Longitude must be between -180 and 180'
            });

        }


        // ==================================================
        // CONVERT CAPACITIES
        // ==================================================

        const emergencyCapacityValue =
            Number(emergencyCapacity);

        const icuCapacityValue =
            Number(icuCapacity);

        const availableEmergencyBedsValue =
            Number(availableEmergencyBeds);

        const availableICUBedsValue =
            Number(availableICUBeds);


        // ==================================================
        // VALIDATE CAPACITIES
        // ==================================================

        if (
            isNaN(emergencyCapacityValue) ||
            emergencyCapacityValue < 0
        ) {

            return res.status(400).json({
                error: 'Invalid emergency capacity',
                message: 'Emergency capacity must be 0 or greater'
            });

        }


        if (
            isNaN(icuCapacityValue) ||
            icuCapacityValue < 0
        ) {

            return res.status(400).json({
                error: 'Invalid ICU capacity',
                message: 'ICU capacity must be 0 or greater'
            });

        }


        if (
            isNaN(availableEmergencyBedsValue) ||
            availableEmergencyBedsValue < 0
        ) {

            return res.status(400).json({
                error: 'Invalid available emergency beds',
                message: 'Available emergency beds must be 0 or greater'
            });

        }


        if (
            isNaN(availableICUBedsValue) ||
            availableICUBedsValue < 0
        ) {

            return res.status(400).json({
                error: 'Invalid available ICU beds',
                message: 'Available ICU beds must be 0 or greater'
            });

        }


        // ==================================================
        // INSERT HOSPITAL
        // ==================================================

        const [result] =
            await db.query(
                `INSERT INTO hospitals
                (
                    address,
                    available_emergency_beds,
                    available_icu_beds,
                    emergency_capacity,
                    icu_capacity,
                    latitude,
                    longitude,
                    name,
                    phone,
                    status
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    address,
                    availableEmergencyBedsValue,
                    availableICUBedsValue,
                    emergencyCapacityValue,
                    icuCapacityValue,
                    latitudeValue,
                    longitudeValue,
                    hospitalName,
                    phone,
                    status
                ]
            );


        // ==================================================
        // GET CREATED HOSPITAL
        // ==================================================

        const [newHospital] =
            await db.query(
                'SELECT * FROM hospitals WHERE id = ?',
                [result.insertId]
            );


        return res.status(201).json(
            newHospital[0]
        );


    } catch (error) {

        console.error(
            'Create Hospital Error:',
            error.message
        );

        return res.status(400).json({
            error: error.message,
            message: error.message
        });
    }
};


// ======================================================
// UPDATE AVAILABLE EMERGENCY BEDS
// ======================================================

exports.updateEmergencyBeds = async (req, res) => {
    try {

        const { id } = req.params;

        const {
            availableEmergencyBeds
        } = req.body;


        if (
            availableEmergencyBeds === undefined ||
            availableEmergencyBeds === null
        ) {

            return res.status(400).json({
                error: 'Available emergency beds is required',
                message: 'Available emergency beds is required'
            });

        }


        const beds =
            Number(availableEmergencyBeds);


        if (
            isNaN(beds) ||
            beds < 0
        ) {

            return res.status(400).json({
                error: 'Invalid emergency bed value',
                message: 'Emergency beds must be 0 or greater'
            });

        }


        const [result] =
            await db.query(
                `UPDATE hospitals
                 SET available_emergency_beds = ?
                 WHERE id = ?`,
                [
                    beds,
                    id
                ]
            );


        if (
            result.affectedRows === 0
        ) {

            return res.status(404).json({
                error: 'Hospital not found',
                message: 'Hospital not found'
            });

        }


        res.json({
            message:
                'Emergency bed capacity updated successfully'
        });


    } catch (error) {

        console.error(
            'Update Emergency Beds Error:',
            error.message
        );

        res.status(500).json({
            error:
                'Failed to update emergency beds: ' +
                error.message,

            message:
                'Failed to update emergency beds: ' +
                error.message
        });
    }
};


// ======================================================
// UPDATE AVAILABLE ICU BEDS
// ======================================================

exports.updateICUBeds = async (req, res) => {
    try {

        const { id } = req.params;

        const {
            availableICUBeds
        } = req.body;


        if (
            availableICUBeds === undefined ||
            availableICUBeds === null
        ) {

            return res.status(400).json({
                error: 'Available ICU beds is required',
                message: 'Available ICU beds is required'
            });

        }


        const beds =
            Number(availableICUBeds);


        if (
            isNaN(beds) ||
            beds < 0
        ) {

            return res.status(400).json({
                error: 'Invalid ICU bed value',
                message: 'ICU beds must be 0 or greater'
            });

        }


        const [result] =
            await db.query(
                `UPDATE hospitals
                 SET available_icu_beds = ?
                 WHERE id = ?`,
                [
                    beds,
                    id
                ]
            );


        if (
            result.affectedRows === 0
        ) {

            return res.status(404).json({
                error: 'Hospital not found',
                message: 'Hospital not found'
            });

        }


        res.json({
            message:
                'ICU bed capacity updated successfully'
        });


    } catch (error) {

        console.error(
            'Update ICU Beds Error:',
            error.message
        );

        res.status(500).json({
            error:
                'Failed to update ICU beds: ' +
                error.message,

            message:
                'Failed to update ICU beds: ' +
                error.message
        });
    }
};


// ======================================================
// UPDATE HOSPITAL STATUS
// ======================================================

exports.updateHospitalStatus = async (req, res) => {
    try {

        const { id } = req.params;

        const { status } = req.body;


        if (!status) {

            return res.status(400).json({
                error: 'Status is required',
                message: 'Status is required'
            });

        }


        const [result] =
            await db.query(
                `UPDATE hospitals
                 SET status = ?
                 WHERE id = ?`,
                [
                    status,
                    id
                ]
            );


        if (
            result.affectedRows === 0
        ) {

            return res.status(404).json({
                error: 'Hospital not found',
                message: 'Hospital not found'
            });

        }


        res.json({
            message:
                'Hospital status updated successfully'
        });


    } catch (error) {

        console.error(
            'Update Hospital Status Error:',
            error.message
        );

        res.status(500).json({
            error:
                'Failed to update hospital status: ' +
                error.message,

            message:
                'Failed to update hospital status: ' +
                error.message
        });
    }
};