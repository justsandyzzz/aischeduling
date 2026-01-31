const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env.local') });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const Faculty = require('./models/Faculty');
const Subject = require('./models/Subject');
const Room = require('./models/Room');
const ClassGroup = require('./models/ClassGroup');
const ScheduleEntry = require('./models/ScheduleEntry');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
const MONGODB_URI = process.env.MONGODB_URI || process.env.VITE_MONGODB_URI;

if (!MONGODB_URI) {
    console.error("❌ MONGODB_URI is not defined in .env files");
    // Don't exit, just warn, so I can set it up
} else {
    mongoose.connect(MONGODB_URI)
        .then(() => console.log('✅ MongoDB Connected'))
        .catch(err => console.error('❌ MongoDB Connection Error:', err));
}

// Routes
app.get('/api/initial-data', async (req, res) => {
    try {
        const faculties = await Faculty.find();
        const subjects = await Subject.find();
        const rooms = await Room.find();
        const classGroups = await ClassGroup.find();
        const entries = await ScheduleEntry.find();

        res.json({
            faculties,
            subjects,
            rooms,
            classGroups,
            entries
        });
    } catch (error) {
        console.error('❌ Error fetching initial data:', error.message);
        if (error.name === 'MongooseServerSelectionError') {
            console.error('Possible IP whitelist or connection issue');
        }
        res.status(500).json({ error: 'Server Error', details: error.message });
    }
});



app.post('/api/sync', async (req, res) => {
    try {
        const { faculties, subjects, rooms, classGroups, entries } = req.body;
        await Promise.all([
            Faculty.deleteMany({}),
            Subject.deleteMany({}),
            Room.deleteMany({}),
            ClassGroup.deleteMany({}),
            ScheduleEntry.deleteMany({})
        ]);
        await Promise.all([
            Faculty.insertMany(faculties),
            Subject.insertMany(subjects),
            Room.insertMany(rooms),
            ClassGroup.insertMany(classGroups),
            ScheduleEntry.insertMany(entries)
        ]);
        res.json({ success: true, message: 'Data synced successfully' });
    } catch (error) {
        console.error('Error syncing data:', error);
        res.status(500).json({ error: 'Server Error during sync' });
    }
});

app.get('/api/health', (req, res) => {
    res.send('Server is running');
});

// Start Server
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
