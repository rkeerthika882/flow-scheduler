const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    type: String,
    default: '',
    trim: true
  },
  category: {
    type: String,
    enum: ['work', 'personal', 'health', 'social'],
    default: 'work'
  },
  date: {
    type: String, // stored as 'YYYY-MM-DD' for simple day grouping
    required: true
  },
  start: {
    type: String, // 'HH:MM' 24hr
    required: true
  },
  end: {
    type: String, // 'HH:MM' 24hr
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Event', eventSchema);
