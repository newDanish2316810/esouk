// Public: settings, health, new enquiry
const Enquiry = require('../models/enquiryModel');
const R = require('../utils/enquiryRules');

function badRequest(msg) {
  const e = new Error(msg);
  e.status = 400;
  return e;
}

function text(v, max) {
  return String(v ?? '').trim().slice(0, max);
}

// Simple limit: max 5 enquiries per phone/IP every 10 minutes
const recent = new Map();
function tooMany(key) {
  const now = Date.now();
  const list = (recent.get(key) || []).filter((t) => now - t < 10 * 60 * 1000);
  list.push(now);
  recent.set(key, list);
  return list.length > 5;
}

async function health(req, res) {
  await Enquiry.ping();
  res.json({ ok: true });
}

function settings(req, res) {
  res.json({ services: R.SERVICES, budgets: R.BUDGETS });
}

async function createEnquiry(req, res) {
  const b = req.body || {};

  // Hidden "website" field: real people leave it empty, bots fill it
  if (b.website) return res.json({ ok: true, reference_id: 'ES-THANKS' });

  if (tooMany(req.ip)) throw Object.assign(new Error('Too many enquiries. Please try again later or call us.'), { status: 429 });

  const name = text(b.name, R.LIMITS.name);
  if (name.length < 2) throw badRequest('Please enter your name.');

  const phone = R.cleanPhone(b.phone);
  if (!phone) throw badRequest('Please enter a valid 10-digit mobile number.');

  const email = text(b.email, R.LIMITS.email);
  if (email && !R.isEmail(email)) throw badRequest('Please enter a valid email, or leave it empty.');

  const service = text(b.service, 60);
  if (!R.SERVICES.includes(service)) throw badRequest('Please choose what you need.');

  const budget = text(b.budget, 40);
  if (budget && !R.BUDGETS.includes(budget)) throw badRequest('Please choose a budget from the list.');

  const enquiry = {
    name,
    phone,
    email: email || null,
    business_name: text(b.business_name, R.LIMITS.business_name) || null,
    service,
    budget: budget || null,
    message: text(b.message, R.LIMITS.message) || null,
  };

  let ref;
  do { ref = R.makeReferenceId(); } while (await Enquiry.referenceExists(ref));
  enquiry.reference_id = ref;

  await Enquiry.create(enquiry);
  res.status(201).json({ ok: true, reference_id: ref });
}

module.exports = { health, settings, createEnquiry };
