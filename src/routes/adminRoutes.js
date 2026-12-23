// Admin URLs, all behind the password check
const express = require('express');
const adminAuth = require('../middleware/adminAuth');
const c = require('../controllers/adminEnquiryController');

const router = express.Router();
router.use(adminAuth);
router.get('/check', c.check);
router.get('/stats', c.stats);
router.get('/enquiries', c.list);
router.patch('/enquiries/:id', c.update);
router.delete('/enquiries/:id', c.remove);

module.exports = router;
