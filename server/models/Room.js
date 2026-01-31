const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    type: { type: String, required: true, enum: ['Classroom', 'Lab'] },
    capacity: { type: Number, required: true }
});

module.exports = mongoose.model('Room', roomSchema);
