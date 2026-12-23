// SQL for enquiries (SQL only, no rules here)
const { db } = require('../config/db');

async function create(e) {
  await db.execute({
    sql: `INSERT INTO enquiries (reference_id, name, phone, email, business_name, service, budget, message)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [e.reference_id, e.name, e.phone, e.email, e.business_name, e.service, e.budget, e.message],
  });
}

async function referenceExists(ref) {
  const r = await db.execute({ sql: 'SELECT 1 FROM enquiries WHERE reference_id = ?', args: [ref] });
  return r.rows.length > 0;
}

async function list(status) {
  const r = status
    ? await db.execute({ sql: 'SELECT * FROM enquiries WHERE status = ? ORDER BY id DESC', args: [status] })
    : await db.execute('SELECT * FROM enquiries ORDER BY id DESC');
  return r.rows;
}

async function findById(id) {
  const r = await db.execute({ sql: 'SELECT * FROM enquiries WHERE id = ?', args: [id] });
  return r.rows[0] || null;
}

async function update(id, status, note) {
  await db.execute({
    sql: `UPDATE enquiries SET status = ?, admin_note = ?, updated_at = datetime('now') WHERE id = ?`,
    args: [status, note, id],
  });
}

async function remove(id) {
  await db.execute({ sql: 'DELETE FROM enquiries WHERE id = ?', args: [id] });
}

async function stats() {
  const byStatus = await db.execute('SELECT status, COUNT(*) AS n FROM enquiries GROUP BY status');
  const today = await db.execute(
    `SELECT COUNT(*) AS n FROM enquiries WHERE date(created_at, '+330 minutes') = date('now', '+330 minutes')`
  );
  const total = await db.execute('SELECT COUNT(*) AS n FROM enquiries');
  return { byStatus: byStatus.rows, today: Number(today.rows[0].n), total: Number(total.rows[0].n) };
}

async function ping() {
  await db.execute('SELECT 1');
}

module.exports = { create, referenceExists, list, findById, update, remove, stats, ping };
