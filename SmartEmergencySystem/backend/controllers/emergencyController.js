const db = require('../config/db');

const {
    prioritizeEmergencies,
    findNearestAmbulance
} = require('../src/utils/algorithms');


// ======================================================
// GET ALL ACTIVE EMERGENCIES
// ======================================================

exports.getAllEmergencies = async (req, res) => {
    try {

        const [rows] = await db.query(
            `SELECT *
             FROM emergencies
             WHERE status != 'RESOLVED'
             ORDER BY requested_at DESC`
        );

        const sortedEmergencies =
            prioritizeEmergencies(rows);

        return res.status(200).json(
            sortedEmergencies
        );

    } catch (error) {

        console.error(
            'Get Emergencies Error:',
            error
        );

        return res.status(500).json({
            error: 'Database error: ' + error.message,
            message: 'Database error: ' + error.message
        });
    }
};


// ======================================================
// CREATE EMERGENCY
// ======================================================

exports.createEmergency = async (req, res) => {

    try {

        console.log('====================================');
        console.log('Incoming Emergency Payload:');
        console.log(req.body);
        console.log('====================================');


        // ==================================================
        // EMERGENCY TYPE
        // Supports:
        // emergencyType
        // type
        // ==================================================

        const emergencyType = String(
            req.body.emergencyType ||
            req.body.type ||
            'ACCIDENT'
        ).trim().substring(0, 50);


        // ==================================================
        // ORIGINAL CONDITION FROM FRONTEND
        // Supports:
        // patientCondition
        // condition
        // ==================================================

        const rawCondition =
            req.body.patientCondition ||
            req.body.condition ||
            'CRITICAL';


        const conditionUpper =
            String(rawCondition)
                .trim()
                .toUpperCase();


        // ==================================================
        // PATIENT CONDITION
        //
        // Your database appears to use:
        // CRITICAL
        // SERIOUS
        //
        // Frontend can send:
        // CRITICAL
        // HIGH
        // SERIOUS
        // MEDIUM
        // LOW
        // ==================================================

        let patientCondition;

        switch (conditionUpper) {

            case 'CRITICAL':
                patientCondition = 'CRITICAL';
                break;

            case 'HIGH':
                patientCondition = 'SERIOUS';
                break;

            case 'SERIOUS':
                patientCondition = 'SERIOUS';
                break;

            case 'MEDIUM':
                patientCondition = 'SERIOUS';
                break;

            case 'LOW':
                patientCondition = 'SERIOUS';
                break;

            default:
                patientCondition = 'SERIOUS';
                break;
        }


        // ==================================================
        // NUMBER OF PATIENTS
        //
        // Supports:
        // numberOfPatients
        // numPatients
        // patients
        // ==================================================

        const numberOfPatients = Number(
            req.body.numberOfPatients ||
            req.body.numPatients ||
            req.body.patients ||
            1
        );


        // ==================================================
        // VALIDATE NUMBER OF PATIENTS
        // ==================================================

        if (
            !Number.isInteger(numberOfPatients) ||
            numberOfPatients < 1
        ) {

            return res.status(400).json({
                error: 'Number of patients must be at least 1',
                message: 'Number of patients must be at least 1'
            });

        }


        // ==================================================
        // COORDINATE PARSER
        // ==================================================

        const parseCoordinate = (value) => {

            if (
                value === undefined ||
                value === null ||
                value === ''
            ) {
                return null;
            }


            if (
                typeof value === 'number'
            ) {

                return Number.isFinite(value)
                    ? value
                    : null;

            }


            const cleaned =
                String(value)
                    .trim()
                    .replace(/°/g, '')
                    .replace(/[NSEW]/gi, '')
                    .trim();


            const number =
                Number(cleaned);


            return Number.isFinite(number)
                ? number
                : null;

        };


        // ==================================================
        // LATITUDE
        //
        // Supports:
        // latitude
        // lat
        // ==================================================

        const latitude =
            parseCoordinate(
                req.body.latitude !== undefined
                    ? req.body.latitude
                    : req.body.lat
            );


        // ==================================================
        // LONGITUDE
        //
        // Supports:
        // longitude
        // lng
        // lon
        // ==================================================

        const longitude =
            parseCoordinate(
                req.body.longitude !== undefined
                    ? req.body.longitude
                    : req.body.lng !== undefined
                        ? req.body.lng
                        : req.body.lon
            );


        // ==================================================
        // VALIDATE COORDINATES
        // ==================================================

        if (
            latitude === null ||
            longitude === null
        ) {

            return res.status(400).json({
                error: 'Valid latitude and longitude are required',
                message: 'Valid latitude and longitude are required'
            });

        }


        if (
            latitude < -90 ||
            latitude > 90
        ) {

            return res.status(400).json({
                error: 'Invalid latitude',
                message: 'Latitude must be between -90 and 90'
            });

        }


        if (
            longitude < -180 ||
            longitude > 180
        ) {

            return res.status(400).json({
                error: 'Invalid longitude',
                message: 'Longitude must be between -180 and 180'
            });

        }


        // ==================================================
        // DESCRIPTION
        //
        // Supports:
        // description
        // info
        // additionalInformation
        // ==================================================

        const description =
            req.body.description ||
            req.body.info ||
            req.body.additionalInformation ||
            req.body.additional_info ||
            '';


        // ==================================================
        // PRIORITY
        // ==================================================

        let priority =
            req.body.priority;


        if (!priority) {

            switch (conditionUpper) {

                case 'CRITICAL':
                    priority = 'URGENT';
                    break;

                case 'HIGH':
                    priority = 'HIGH';
                    break;

                case 'SERIOUS':
                    priority = 'HIGH';
                    break;

                case 'MEDIUM':
                    priority = 'MEDIUM';
                    break;

                case 'LOW':
                    priority = 'LOW';
                    break;

                default:
                    priority = 'HIGH';
                    break;
            }

        } else {

            priority =
                String(priority)
                    .trim()
                    .toUpperCase();

        }


        // ==================================================
        // REQUEST NUMBER
        // ==================================================

        const requestNumber =
            'REQ-' + Date.now();


        // ==================================================
        // PREFERRED HOSPITAL
        //
        // Frontend sends:
        // hospital: "NEAREST"
        //
        // In that case:
        // preferredHospitalId = NULL
        // ==================================================

        let preferredHospitalId = null;


        if (
            req.body.preferredHospitalId !== undefined &&
            req.body.preferredHospitalId !== null &&
            req.body.preferredHospitalId !== ''
        ) {

            preferredHospitalId =
                req.body.preferredHospitalId;

        } else if (
            req.body.hospitalId !== undefined &&
            req.body.hospitalId !== null &&
            req.body.hospitalId !== ''
        ) {

            preferredHospitalId =
                req.body.hospitalId;

        } else if (
            req.body.hospital &&
            req.body.hospital !== 'NEAREST'
        ) {

            const hospitalValue =
                Number(req.body.hospital);

            if (
                Number.isInteger(hospitalValue)
            ) {

                preferredHospitalId =
                    hospitalValue;

            }

        }


        // ==================================================
        // LOG FINAL DATA
        // ==================================================

        console.log('====================================');
        console.log('FINAL EMERGENCY DATA');
        console.log('====================================');

        console.log({
            requestNumber,
            emergencyType,
            rawCondition,
            patientCondition,
            numberOfPatients,
            latitude,
            longitude,
            description,
            priority,
            preferredHospitalId
        });

        console.log('====================================');


        // ==================================================
        // INSERT INTO DATABASE
        // ==================================================

        const [result] =
            await db.query(
                `INSERT INTO emergencies
                (
                    request_number,
                    emergency_type,
                    patient_condition,
                    number_of_patients,
                    latitude,
                    longitude,
                    description,
                    priority,
                    status,
                    preferred_hospital_id,
                    requested_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
                [
                    requestNumber,
                    emergencyType,
                    patientCondition,
                    numberOfPatients,
                    latitude,
                    longitude,
                    description,
                    priority,
                    'PENDING',
                    preferredHospitalId
                ]
            );


        // ==================================================
        // GET CREATED EMERGENCY
        // ==================================================

        const [newEmergency] =
            await db.query(
                `SELECT *
                 FROM emergencies
                 WHERE id = ?`,
                [result.insertId]
            );


        if (
            newEmergency.length === 0
        ) {

            return res.status(500).json({
                error: 'Emergency was inserted but could not be retrieved',
                message: 'Emergency was inserted but could not be retrieved'
            });

        }


        console.log('====================================');
        console.log(
            'Emergency successfully created:',
            newEmergency[0]
        );
        console.log('====================================');


        return res.status(201).json(
            newEmergency[0]
        );


    } catch (error) {

        console.error('====================================');
        console.error('CREATE EMERGENCY ERROR');
        console.error('====================================');

        console.error(
            'Message:',
            error.message
        );

        console.error(
            'SQL Message:',
            error.sqlMessage
        );

        console.error(
            'SQL State:',
            error.sqlState
        );

        console.error(
            'Code:',
            error.code
        );

        console.error('====================================');


        return res.status(400).json({
            error:
                error.sqlMessage ||
                error.message,

            message:
                error.sqlMessage ||
                error.message
        });

    }
};


// ======================================================
// GET OPTIMAL AMBULANCE ROUTE
// ======================================================

exports.getOptimalDispatchRoute = async (
    req,
    res
) => {

    try {

        const {
            emergencyId
        } = req.params;


        // ==================================================
        // GET EMERGENCY
        // ==================================================

        const [emergencyRows] =
            await db.query(
                `SELECT *
                 FROM emergencies
                 WHERE id = ?`,
                [emergencyId]
            );


        if (
            emergencyRows.length === 0
        ) {

            return res.status(404).json({

                error:
                    'Emergency not found',

                message:
                    'Emergency not found'

            });

        }


        const emergency =
            emergencyRows[0];


        // ==================================================
        // GET AVAILABLE AMBULANCES
        // ==================================================

        const [fleetRows] =
            await db.query(
                `SELECT *
                 FROM fleet
                 WHERE status = 'AVAILABLE'`
            );


        if (
            fleetRows.length === 0
        ) {

            return res.status(400).json({

                error:
                    'No available ambulances found in fleet',

                message:
                    'No available ambulances found in fleet'

            });

        }


        // ==================================================
        // FIND NEAREST AMBULANCE
        // ==================================================

        const optimalDispatch =
            findNearestAmbulance(
                {
                    lat:
                        Number(
                            emergency.latitude
                        ),

                    lon:
                        Number(
                            emergency.longitude
                        )
                },

                fleetRows
            );


        // ==================================================
        // CHECK ALGORITHM RESULT
        // ==================================================

        if (!optimalDispatch) {

            return res.status(404).json({

                error:
                    'Unable to find suitable ambulance',

                message:
                    'Unable to find suitable ambulance'

            });

        }


        // ==================================================
        // RESPONSE
        // ==================================================

        return res.json({

            emergencyId:
                emergency.id,

            patientLocation: {

                lat:
                    Number(
                        emergency.latitude
                    ),

                lon:
                    Number(
                        emergency.longitude
                    )

            },

            recommendedDispatch:
                optimalDispatch

        });


    } catch (error) {

        console.error(
            'Optimal Route Error:',
            error
        );


        return res.status(500).json({

            error:
                'Algorithm dispatch error: ' +
                error.message,

            message:
                'Algorithm dispatch error: ' +
                error.message

        });

    }
};


// ======================================================
// FIND NEAREST HOSPITAL
// ======================================================

exports.findNearestHospital = async (
    req,
    res
) => {

    try {

        const {
            emergencyId
        } = req.params;


        // ==================================================
        // GET PATIENT LOCATION
        // ==================================================

        const [emergencyRows] =
            await db.query(
                `SELECT
                    id,
                    latitude,
                    longitude
                 FROM emergencies
                 WHERE id = ?`,
                [emergencyId]
            );


        if (
            emergencyRows.length === 0
        ) {

            return res.status(404).json({

                error:
                    'Emergency not found',

                message:
                    'Emergency not found'

            });

        }


        const emergency =
            emergencyRows[0];


        const patientLatitude =
            Number(
                emergency.latitude
            );


        const patientLongitude =
            Number(
                emergency.longitude
            );


        // ==================================================
        // GET AVAILABLE HOSPITALS
        // ==================================================

        const [hospitalRows] =
            await db.query(
                `SELECT *
                 FROM hospitals
                 WHERE status = 'AVAILABLE'
                 AND latitude IS NOT NULL
                 AND longitude IS NOT NULL`
            );


        if (
            hospitalRows.length === 0
        ) {

            return res.status(404).json({

                error:
                    'No available hospitals found',

                message:
                    'No available hospitals found'

            });

        }


        // ==================================================
        // HAVERSINE DISTANCE
        // ==================================================

        const calculateDistance = (
            lat1,
            lon1,
            lat2,
            lon2
        ) => {

            const R = 6371;


            const dLat =
                (
                    lat2 - lat1
                ) *
                Math.PI /
                180;


            const dLon =
                (
                    lon2 - lon1
                ) *
                Math.PI /
                180;


            const a =
                Math.sin(
                    dLat / 2
                ) *
                Math.sin(
                    dLat / 2
                ) +

                Math.cos(
                    lat1 *
                    Math.PI /
                    180
                ) *

                Math.cos(
                    lat2 *
                    Math.PI /
                    180
                ) *

                Math.sin(
                    dLon / 2
                ) *

                Math.sin(
                    dLon / 2
                );


            const c =
                2 *
                Math.atan2(
                    Math.sqrt(a),
                    Math.sqrt(
                        1 - a
                    )
                );


            return R * c;

        };


        // ==================================================
        // FIND CLOSEST HOSPITAL
        // ==================================================

        let nearestHospital =
            null;


        let shortestDistance =
            Infinity;


        hospitalRows.forEach(
            (hospital) => {

                const hospitalLatitude =
                    Number(
                        hospital.latitude
                    );


                const hospitalLongitude =
                    Number(
                        hospital.longitude
                    );


                if (
                    !Number.isFinite(
                        hospitalLatitude
                    ) ||
                    !Number.isFinite(
                        hospitalLongitude
                    )
                ) {

                    return;

                }


                const distance =
                    calculateDistance(
                        patientLatitude,
                        patientLongitude,
                        hospitalLatitude,
                        hospitalLongitude
                    );


                if (
                    distance <
                    shortestDistance
                ) {

                    shortestDistance =
                        distance;


                    nearestHospital = {

                        id:
                            hospital.id,

                        name:
                            hospital.name,

                        address:
                            hospital.address,

                        phone:
                            hospital.phone,

                        latitude:
                            hospitalLatitude,

                        longitude:
                            hospitalLongitude,

                        status:
                            hospital.status,

                        emergencyCapacity:
                            hospital.emergency_capacity,

                        icuCapacity:
                            hospital.icu_capacity,

                        availableEmergencyBeds:
                            hospital.available_emergency_beds,

                        availableICUBeds:
                            hospital.available_icu_beds,

                        distanceKm:
                            Number(
                                distance.toFixed(2)
                            )

                    };

                }

            }
        );


        // ==================================================
        // CHECK RESULT
        // ==================================================

        if (
            !nearestHospital
        ) {

            return res.status(404).json({

                error:
                    'Unable to calculate nearest hospital',

                message:
                    'Unable to calculate nearest hospital'

            });

        }


        // ==================================================
        // RETURN
        // ==================================================

        return res.json({

            emergencyId:
                emergency.id,

            patientLocation: {

                lat:
                    patientLatitude,

                lon:
                    patientLongitude

            },

            nearestHospital

        });


    } catch (error) {

        console.error(
            'Find Nearest Hospital Error:',
            error
        );


        return res.status(500).json({

            error:
                'Hospital search error: ' +
                error.message,

            message:
                'Hospital search error: ' +
                error.message

        });

    }
};


// ======================================================
// RESOLVE / REMOVE EMERGENCY
// ======================================================

exports.deleteEmergency = async (
    req,
    res
) => {

    try {

        const {
            emergencyId
        } = req.params;


        // ==================================================
        // CHECK EXISTING EMERGENCY
        // ==================================================

        const [existingRows] =
            await db.query(
                `SELECT id
                 FROM emergencies
                 WHERE id = ?`,
                [emergencyId]
            );


        if (
            existingRows.length === 0
        ) {

            return res.status(404).json({

                error:
                    'Emergency not found',

                message:
                    'Emergency not found'

            });

        }


        // ==================================================
        // RESOLVE EMERGENCY
        // ==================================================

        const [result] =
            await db.query(
                `UPDATE emergencies
                 SET status = 'RESOLVED',
                     updated_at = NOW()
                 WHERE id = ?`,
                [emergencyId]
            );


        if (
            result.affectedRows === 0
        ) {

            return res.status(400).json({

                error:
                    'Emergency could not be resolved',

                message:
                    'Emergency could not be resolved'

            });

        }


        // ==================================================
        // RESPONSE
        // ==================================================

        return res.json({

            success:
                true,

            message:
                'Emergency resolved successfully',

            emergencyId:
                emergencyId

        });


    } catch (error) {

        console.error(
            'Remove Emergency Error:',
            error
        );


        return res.status(500).json({

            error:
                error.message,

            message:
                error.message

        });

    }
};