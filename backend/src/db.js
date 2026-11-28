'use strict';
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

const DATA_DIR = path.resolve(__dirname, '..', 'data');
const DB_PATH = process.env.EVENTPASS_DB || path.join(DATA_DIR, 'eventpass.db');
const SCHEMA_PATH = path.resolve(__dirname, '..', 'db', 'schema.sql');

function openDb() {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new Database(DB_PATH);
  db.pragma('foreign_keys = ON');
  db.exec(fs.readFileSync(SCHEMA_PATH, 'utf8')); // idempotent (IF NOT EXISTS)
  return db;
}

module.exports = { openDb, DB_PATH, SCHEMA_PATH };
