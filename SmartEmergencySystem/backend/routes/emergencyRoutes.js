const express = require('express');

const router = express.Router();

const emergencyController =
    require('../controllers/emergencyController');


// ======================================================
// FIND NEAREST HOSPITAL
// ======================================================

router.get(
    '/:emergencyId/nearest-hospital',
    emergencyController.findNearestHospital
);


// ======================================================
// CALCULATE OPTIMAL AMBULANCE ROUTE
// ======================================================

router.get(
    '/:emergencyId/optimal-route',
    emergencyController.getOptimalDispatchRoute
);


// ======================================================
// GET ALL ACTIVE EMERGENCIES
// ======================================================

router.get(
    '/',
    emergencyController.getAllEmergencies
);


// ======================================================
// CREATE EMERGENCY
// ======================================================

router.post(
    '/',
    emergencyController.createEmergency
);


// ======================================================
// RESOLVE / REMOVE EMERGENCY
// ======================================================

router.delete(
    '/:emergencyId',
    emergencyController.deleteEmergency
);


module.exports = router;