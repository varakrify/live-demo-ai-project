'use strict';
// DESTRUCTIVE, DEMO USE ONLY: drops all tables and re-seeds the sample event.
// Registrations are left empty so the first registration is EP-0001.
const { openDb, DB_PATH } = require('../src/db');

const db = openDb();
db.pragma('foreign_keys = OFF');
db.exec(`
  DROP TABLE IF EXISTS registrations;
  DROP TABLE IF EXISTS agenda_sessions;
  DROP TABLE IF EXISTS events;
`);
db.close();

const fresh = openDb(); // recreates tables, foreign keys ON
const sessions = [
  ['10:00', 'Welcome and registration desk'],
  ['10:30', 'Keynote: Building small web apps'],
  ['11:30', 'Lightning talks'],
  ['12:30', 'Networking lunch'],
];

fresh.transaction(() => {
  fresh.prepare(
    `INSERT INTO events (id, name, event_date, start_time, venue, description, is_sample)
     VALUES (1, ?, ?, ?, ?, ?, 1)`
  ).run(
    'Kakinada Tech Meetup',
    '2026-12-28',
    '10:00',
    'Sample Convention Hall, Kakinada (placeholder venue)',
    'Sample event for the EventPass demo. Fictional data.'
  );
  const ins = fresh.prepare(
    'INSERT INTO agenda_sessions (event_id, start_time, title, sort_order) VALUES (1, ?, ?, ?)'
  );
  sessions.forEach(([t, title], i) => ins.run(t, title, i + 1));
})();
fresh.close();
console.log('Database reset and seeded: ' + DB_PATH);
