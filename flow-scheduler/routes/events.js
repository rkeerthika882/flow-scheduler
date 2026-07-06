const express = require('express');
const router = express.Router();
const Event = require('../models/Event');

// helper: convert 'HH:MM' to minutes since midnight
function timeToMin(t) {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

// helper: attach a `conflict` boolean to each event by checking same-day overlaps
function flagConflicts(events) {
  const flagged = events.map(e => ({ ...e.toObject(), conflict: false }));
  for (let i = 0; i < flagged.length; i++) {
    for (let j = 0; j < flagged.length; j++) {
      if (i === j) continue;
      const a = flagged[i], b = flagged[j];
      if (a.date !== b.date) continue;
      const aS = timeToMin(a.start), aE = timeToMin(a.end);
      const bS = timeToMin(b.start), bE = timeToMin(b.end);
      if (aS < bE && bS < aE) {
        flagged[i].conflict = true;
      }
    }
  }
  return flagged;
}

// GET /api/events - list all events (with conflict flags)
router.get('/', async (req, res) => {
  try {
    const events = await Event.find().sort({ date: 1, start: 1 });
    res.json(flagConflicts(events));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch events', details: err.message });
  }
});

// POST /api/events - create a new event
router.post('/', async (req, res) => {
  try {
    const { title, location, category, date, start, end } = req.body;

    if (!title || !date || !start || !end) {
      return res.status(400).json({ error: 'title, date, start and end are required' });
    }
    if (timeToMin(end) <= timeToMin(start)) {
      return res.status(400).json({ error: 'End time must be after start time' });
    }

    const event = await Event.create({ title, location, category, date, start, end });
    res.status(201).json(event);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create event', details: err.message });
  }
});

// DELETE /api/events/:id - remove an event
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Event.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Event not found' });
    res.json({ message: 'Event deleted', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete event', details: err.message });
  }
});

// GET /api/events/suggest?date=YYYY-MM-DD&duration=30 - find free slots on a given day
router.get('/suggest', async (req, res) => {
  try {
    const { date, duration } = req.query;
    const dur = parseInt(duration, 10);

    if (!date || !dur) {
      return res.status(400).json({ error: 'date and duration query params are required' });
    }

    const DAY_START = 8 * 60;  // 8:00 AM
    const DAY_END = 21 * 60;   // 9:00 PM

    const dayEvents = await Event.find({ date }).sort({ start: 1 });
    const busy = dayEvents.map(e => [timeToMin(e.start), timeToMin(e.end)]);

    const free = [];
    let cursor = DAY_START;
    busy.forEach(([s, e]) => {
      if (s - cursor >= dur) free.push([cursor, s]);
      cursor = Math.max(cursor, e);
    });
    if (DAY_END - cursor >= dur) free.push([cursor, DAY_END]);

    const minToTime = (m) => {
      const h = Math.floor(m / 60), mm = m % 60;
      return `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    };

    res.json(free.map(([s, e]) => ({
      start: minToTime(s),
      end: minToTime(Math.min(e, s + dur))
    })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to suggest slots', details: err.message });
  }
});

module.exports = router;
