const mongoose = require('mongoose');

const scheduleEntrySchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    day: { type: Number, required: true },
    slotId: { type: Number, required: true },
    subjectId: { type: String, required: true },
    facultyId: { type: String, required: true },
    roomId: { type: String, required: true },
    classGroupId: { type: String, required: true },
    isLocked: { type: Boolean, default: false }
});

module.exports = mongoose.model('ScheduleEntry', scheduleEntrySchema);
