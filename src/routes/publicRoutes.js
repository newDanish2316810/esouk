// Customer URLs
const express = require('express');
const router = express.Router();

// Health check (UptimeRobot will call this later)
router.get('/health', (req, res) => {
  res.json({ ok: true, app: 'esouk', time: new Date().toISOString() });
});

module.exports = router;
