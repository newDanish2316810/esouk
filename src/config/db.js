// Database connection and table creation.
// On Render (TURSO_DATABASE_URL set) it uses the Turso web client.
// On the PC it uses a local file: data/esouk.db
const fs = require('fs');
const path = require('path');

let client;

if (process.env.TURSO_DATABASE_URL) {
  const { createClient } = require('@libsql/client/web');
  client = createClient({
    url: process.env.TURSO_DATABASE_URL,
    authToken: process.env.TURSO_AUTH_TOKEN,
  });
  console.log('Database: Turso');
} else {
  const { createClient } = require('@libsql/client');
  const dataDir = path.join(__dirname, '..', '..', 'data');
  fs.mkdirSync(dataDir, { recursive: true });
  client = createClient({ url: 'file:' + path.join(dataDir, 'esouk.db') });
  console.log('Database: local file data/esouk.db');
}

async function initDb() {
  await client.execute(`
    CREATE TABLE IF NOT EXISTS enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reference_id TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT,
      business_name TEXT,
      service TEXT NOT NULL,
      budget TEXT,
      message TEXT,
      status TEXT NOT NULL DEFAULT 'New',
      admin_note TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);
}

module.exports = { db: client, initDb };
