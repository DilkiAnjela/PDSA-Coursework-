const express = require('express');

const router = express.Router();

const hospitalController = require('../controllers/hospitalController');


// Get all hospitals
router.get(
    '/',
    hospitalController.getAllHospitals
);


// Register hospital
router.post(
    '/',
    hospitalController.createHospital
);


// Update available emergency beds
router.patch(
    '/:id/emergency-beds',
    hospitalController.updateEmergencyBeds
);


// Update available ICU beds
router.patch(
    '/:id/icu-beds',
    hospitalController.updateICUBeds
);


// Update hospital status
router.patch(
    '/:id/status',
    hospitalController.updateHospitalStatus
);


module.exports = router;