'use strict';
const express = require('express');

module.exports = function eventRoutes(db) {
  const router = express.Router();
  const getEvent = db.prepare('SELECT * FROM events ORDER BY id LIMIT 1');
  const getAgenda = db.prepare(
    'SELECT start_time, title FROM agenda_sessions WHERE event_id = ? ORDER BY sort_order, id'
  );

  router.get('/event', (req, res) => {
    const ev = getEvent.get();
    if (!ev) {
      return res.status(404).json({ error: { code: 'EVENT_NOT_FOUND', message: 'Event not found.' } });
    }
    const isSample = ev.is_sample === 1;
    res.status(200).json({
      id: ev.id,
      name: ev.name,
      date: ev.event_date,
      startTime: ev.start_time,
      venue: ev.venue,
      description: ev.description,
      isSample,
      sampleNotice: isSample ? 'Sample data: date and venue are placeholders.' : null,
      agenda: getAgenda.all(ev.id).map((s) => ({ time: s.start_time, title: s.title })),
    });
  });
  return router;
};
