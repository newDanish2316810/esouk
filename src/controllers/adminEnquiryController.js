// Admin: list, stats, update status/note, delete
const Enquiry = require('../models/enquiryModel');
const R = require('../utils/enquiryRules');

function check(req, res) {
  res.json({ ok: true });
}

async function list(req, res) {
  const status = R.STATUSES.includes(req.query.status) ? req.query.status : null;
  res.json({ enquiries: await Enquiry.list(status), statuses: R.STATUSES });
}

async function stats(req, res) {
  res.json(await Enquiry.stats());
}

async function update(req, res) {
  const id = Number(req.params.id);
  const current = await Enquiry.findById(id);
  if (!current) return res.status(404).json({ error: 'Enquiry not found' });

  const status = req.body.status ?? current.status;
  if (!R.STATUSES.includes(status)) return res.status(400).json({ error: 'Invalid status' });

  const note = req.body.admin_note !== undefined
    ? String(req.body.admin_note).trim().slice(0, R.LIMITS.admin_note) || null
    : current.admin_note;

  await Enquiry.update(id, status, note);
  res.json({ ok: true });
}

async function remove(req, res) {
  const id = Number(req.params.id);
  if (!(await Enquiry.findById(id))) return res.status(404).json({ error: 'Enquiry not found' });
  await Enquiry.remove(id);
  res.json({ ok: true });
}

module.exports = { check, list, stats, update, remove };
