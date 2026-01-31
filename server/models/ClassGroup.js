const mongoose = require('mongoose');

const classGroupSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    studentCount: { type: Number, required: true },
    subjectRequirements: [{ type: String }]
});

module.exports = mongoose.model('ClassGroup', classGroupSchema);
