// Checks the x-admin-key header against the ADMIN_KEY environment variable
const crypto = require('crypto');

function adminAuth(req, res, next) {
  const expected = process.env.ADMIN_KEY;
  if (!expected) return res.status(500).json({ error: 'Admin password is not set on the server' });

  const given = String(req.get('x-admin-key') || '');
  const a = crypto.createHash('sha256').update(given).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  if (!crypto.timingSafeEqual(a, b)) return res.status(401).json({ error: 'Wrong password' });
  next();
}

module.exports = adminAuth;
