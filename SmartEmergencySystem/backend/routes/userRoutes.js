const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Handles POST /api/users for registration from your frontend form
router.post('/', authController.register);

module.exports = router;