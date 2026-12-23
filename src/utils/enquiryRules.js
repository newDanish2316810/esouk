// All enquiry rules in one place

const SERVICES = [
  'Website development',
  'Online ordering / booking website',
  'E-commerce store',
  'Website redesign or maintenance',
  'Web application / dashboard',
  'Mobile app (Android / iOS)',
  'SAP BTP / CAP / Fiori',
  'Custom software',
  'IT consulting',
  'Not sure yet',
];

const BUDGETS = [
  'Under ₹10,000',
  '₹10,000 - ₹25,000',
  '₹25,000 - ₹50,000',
  '₹50,000 - ₹1,00,000',
  'Above ₹1,00,000',
  'Not sure yet',
];

const STATUSES = ['New', 'Contacted', 'In discussion', 'Converted', 'Closed'];

const LIMITS = { name: 80, email: 120, business_name: 100, message: 1000, admin_note: 500 };

// 10 digits starting 6-9; removes +91 / 91 / leading 0, spaces and dashes
function cleanPhone(raw) {
  let p = String(raw || '').replace(/[\s\-()]/g, '');
  if (p.startsWith('+91')) p = p.slice(3);
  else if (p.length === 12 && p.startsWith('91')) p = p.slice(2);
  else if (p.length === 11 && p.startsWith('0')) p = p.slice(1);
  return /^[6-9]\d{9}$/.test(p) ? p : null;
}

function isEmail(e) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
}

// ES- followed by 6 characters, without 0, O, 1 or I
function makeReferenceId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let id = 'ES-';
  for (let i = 0; i < 6; i++) id += chars[Math.floor(Math.random() * chars.length)];
  return id;
}

module.exports = { SERVICES, BUDGETS, STATUSES, LIMITS, cleanPhone, isEmail, makeReferenceId };
