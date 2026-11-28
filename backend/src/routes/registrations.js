'use strict';
const express = require('express');
const { validateRegistration } = require('../validate');

module.exports = function registrationRoutes(db) {
  const router = express.Router();
  const getEvent = db.prepare('SELECT id FROM events ORDER BY id LIMIT 1');
  const findEmail = db.prepare('SELECT 1 FROM registrations WHERE email = ?');
  const nextId = db.prepare('SELECT COALESCE(MAX(id), 0) + 1 AS n FROM registrations');
  const insert = db.prepare(
    `INSERT INTO registrations (id, registration_id, event_id, name, email, phone, company)
     VALUES (@id, @registration_id, @event_id, @name, @email, @phone, @company)`
  );

  // Check + ID generation + insert run in one IMMEDIATE transaction (write lock held).
  const register = db.transaction((data, eventId) => {
    if (findEmail.get(data.email)) return { duplicate: true };
    const n = nextId.get().n;
    const registrationId = 'EP-' + String(n).padStart(4, '0');
    insert.run({ id: n, registration_id: registrationId, event_id: eventId, ...data });
    return { registrationId };
  });

  router.post('/registrations', (req, res) => {
    const { ok, fields, clean } = validateRegistration(req.body);
    if (!ok) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Please correct the highlighted fields.', fields },
      });
    }
    const ev = getEvent.get();
    if (!ev) {
      return res.status(404).json({ error: { code: 'EVENT_NOT_FOUND', message: 'Event not found.' } });
    }
    let result;
    try {
      result = register.immediate(clean, ev.id);
    } catch (e) {
      if (e && /UNIQUE constraint failed: registrations\.email/.test(e.message)) {
        result = { duplicate: true };
      } else {
        throw e;
      }
    }
    if (result.duplicate) {
      const message = 'This email is already registered.';
      return res.status(409).json({ error: { code: 'DUPLICATE_EMAIL', message, fields: { email: message } } });
    }
    res.status(201).json({
      registrationId: result.registrationId,
      name: clean.name,
      email: clean.email,
      company: clean.company,
      message: 'Registration successful.',
    });
  });
  return router;
};
