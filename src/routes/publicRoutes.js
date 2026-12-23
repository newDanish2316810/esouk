// Customer URLs
const express = require('express');
const c = require('../controllers/enquiryController');

const router = express.Router();
router.get('/health', c.health);
router.get('/settings', c.settings);
router.post('/enquiries', c.createEnquiry);

module.exports = router;
