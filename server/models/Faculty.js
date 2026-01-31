const mongoose = require('mongoose');

const facultySchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  subjectsHandled: [{ type: String }],
  unavailableSlots: [{
    day: { type: Number, required: true },
    slotId: { type: Number, required: true }
  }],
  maxHoursPerDay: { type: Number, required: true },
  maxHoursPerWeek: { type: Number, required: true }
});

module.exports = mongoose.model('Faculty', facultySchema);
