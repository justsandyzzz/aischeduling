const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    credits: { type: Number, required: true },
    type: { type: String, required: true, enum: ['Theory', 'Lab'] },
    continuousSessions: { type: Number, required: true }
});

module.exports = mongoose.model('Subject', subjectSchema);
