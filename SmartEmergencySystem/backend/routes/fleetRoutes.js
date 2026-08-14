const express = require('express');

const router = express.Router();

const ambulanceController = require('../controllers/ambulanceController');
const mapController = require('../controllers/mapController');


// ======================================================
// AMBULANCES
// ======================================================

router.get(
    '/ambulances',
    ambulanceController.getAllAmbulances
);

// Route to register a new ambulance from the frontend form with safe truncation handling
router.post(
    '/ambulances',
    ambulanceController.createAmbulance
);

router.patch(
    '/ambulances/:id',
    ambulanceController.updateAmbulanceStatus
);


// ======================================================
// MAP / ROUTING
// ======================================================

router.get(
    '/network',
    mapController.getRoadNetwork
);

router.post(
    '/route',
    mapController.calculateRoute
);


module.exports = router;