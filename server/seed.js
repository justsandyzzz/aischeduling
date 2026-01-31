const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env.local') });
const mongoose = require('mongoose');

const Faculty = require('./models/Faculty');
const Subject = require('./models/Subject');
const Room = require('./models/Room');
const ClassGroup = require('./models/ClassGroup');
const ScheduleEntry = require('./models/ScheduleEntry');

const MONGODB_URI = process.env.MONGODB_URI || process.env.VITE_MONGODB_URI;

if (!MONGODB_URI) {
    console.error("❌ MONGODB_URI is not defined");
    process.exit(1);
}

mongoose.connect(MONGODB_URI)
    .then(() => console.log('✅ MongoDB Connected for Seeding'))
    .catch(err => {
        console.error('❌ MongoDB Connection Error:', err);
        process.exit(1);
    });

// --- Data Synchronized with constants.ts ---

const INITIAL_SUBJECTS = [
    { id: 'TL', name: 'Transfer Learning (22ALT61)', credits: 5, type: 'Theory', continuousSessions: 1 },
    { id: 'DMBI', name: 'Data Modeling & BI (22ADT61)', credits: 5, type: 'Theory', continuousSessions: 1 },
    { id: 'PE_GRP', name: 'Prof. Elective (MVDA/IS/RML)', credits: 5, type: 'Theory', continuousSessions: 1 },
    { id: 'OE', name: 'Open Elective II', credits: 4, type: 'Theory', continuousSessions: 2 },
    { id: 'UHV', name: 'Universal Human Values (22GET31)', credits: 2, type: 'Theory', continuousSessions: 1 },
    { id: 'TL_LAB', name: 'Transfer Learning Lab (22ALL61)', credits: 3, type: 'Lab', continuousSessions: 3 },
    { id: 'PW', name: 'Project Work I (22ADP62)', credits: 6, type: 'Lab', continuousSessions: 2 },
    { id: 'CTV', name: 'Comp. Test & Viva (22GEP61)', credits: 5, type: 'Theory', continuousSessions: 2 },
    { id: 'IAS_COD', name: 'IAS / COD Lab', credits: 3, type: 'Lab', continuousSessions: 1 },
    { id: 'IOTML_COD', name: 'IOTML / COD Lab', credits: 3, type: 'Lab', continuousSessions: 1 },
    { id: 'RML', name: 'R Prog for ML', credits: 1, type: 'Theory', continuousSessions: 1 }
];

const INITIAL_FACULTY = [
    { id: 'f_natesan', name: 'Dr. P. Natesan', subjectsHandled: ['TL', 'TL_LAB', 'OE'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 20 },
    { id: 'f_charanya', name: 'Ms. J. Charanya', subjectsHandled: ['DMBI', 'DMBI_LAB', 'TL'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 20 },
    { id: 'f_senthil', name: 'Ms. K. Senthilvadivu', subjectsHandled: ['PE_GRP', 'RML', 'PW', 'TL'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 22 },
    { id: 'f_arun', name: 'Mr. R. Arunkumar', subjectsHandled: ['PE_GRP', 'MVDA'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 20 },
    { id: 'f_kayal', name: 'Dr. S. Kayalvili', subjectsHandled: ['PE_GRP', 'IS'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 20 },
    { id: 'f_suba', name: 'Ms. R. Subapriya', subjectsHandled: ['UHV'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 18 },
    { id: 'f_ramya', name: 'Ms. M. Ramyasri', subjectsHandled: ['TL_LAB', 'TL', 'DMBI'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 22 },
    { id: 'f_mohan', name: 'Ms. M. Mohanarasi', subjectsHandled: ['IOTML_COD', 'IOTML'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 22 },
    { id: 'f_varun', name: 'Mr. V. Arun Antony', subjectsHandled: ['IAS_COD', 'IS'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 22 },
    { id: 'f_renu', name: 'Ms. A. S. Renugadevi', subjectsHandled: ['IAS_COD', 'COD'], unavailableSlots: [], maxHoursPerDay: 6, maxHoursPerWeek: 24 },
    { id: 'f_kannan', name: 'Mr. N. Kannan', subjectsHandled: ['CTV', 'PW'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 22 },
    { id: 'f_kala', name: 'Dr. K. S. Kalaivani', subjectsHandled: ['TL', 'OE'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 18 },
    { id: 'f_vimala', name: 'Dr. M. Vimaladevi', subjectsHandled: ['DMBI', 'PE_GRP'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 20 },
    { id: 'f_keerthi', name: 'Ms. S. Keerthika', subjectsHandled: ['UHV'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 18 },
    { id: 'f_suresh', name: 'Dr. M. Suresh', subjectsHandled: ['TL', 'TL_LAB'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 22 },
    { id: 'f_deepa', name: 'Ms. S. Deepa', subjectsHandled: ['DMBI', 'DMBI_LAB'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 22 },
    { id: 'f_karthik', name: 'Mr. D. Karthik', subjectsHandled: ['PE_GRP', 'OE', 'RML'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 22 },
    { id: 'f_divya', name: 'Ms. R. Divya', subjectsHandled: ['PW', 'CTV', 'UHV'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 22 },
    { id: 'f_balaji', name: 'Mr. K. Balaji', subjectsHandled: ['IOTML_COD', 'IAS_COD'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 22 },
];

const INITIAL_ROOMS = [
    { id: 'r_208', name: 'AAB 208 (III-A)', type: 'Classroom', capacity: 65 },
    { id: 'r_209', name: 'AAB 209 (III-B)', type: 'Classroom', capacity: 65 },
    { id: 'r_213', name: 'AAB 213 (III-C)', type: 'Classroom', capacity: 65 },
    { id: 'r_214', name: 'AAB 214 (III-AIML A)', type: 'Classroom', capacity: 65 },
    { id: 'r_215', name: 'AAB 215 (III-AIML B)', type: 'Classroom', capacity: 65 },
    { id: 'l_cc1', name: 'CC1 & CC2', type: 'Lab', capacity: 80 },
    { id: 'l_cc7', name: 'CC7 & CC8', type: 'Lab', capacity: 80 },
    { id: 'l_cc9', name: 'CC9 & CC10', type: 'Lab', capacity: 80 },
];

const INITIAL_CLASSES = [
    { id: 'class_a', name: 'III AIDS - A', studentCount: 60, subjectRequirements: ['TL', 'DMBI', 'PE_GRP', 'OE', 'UHV', 'TL_LAB', 'PW', 'CTV', 'IAS_COD', 'IOTML_COD', 'RML'] },
    { id: 'class_b', name: 'III AIDS - B', studentCount: 60, subjectRequirements: ['TL', 'DMBI', 'PE_GRP', 'OE', 'UHV', 'TL_LAB', 'PW', 'CTV', 'IAS_COD', 'IOTML_COD', 'RML'] },
    { id: 'class_c', name: 'III AIDS - C', studentCount: 60, subjectRequirements: ['TL', 'DMBI', 'PE_GRP', 'OE', 'UHV', 'TL_LAB', 'PW', 'CTV', 'IAS_COD', 'IOTML_COD', 'RML'] },
    { id: 'class_aiml_a', name: 'III AIML - A', studentCount: 60, subjectRequirements: ['TL', 'DMBI', 'PE_GRP', 'OE', 'UHV', 'TL_LAB', 'PW', 'CTV', 'IAS_COD', 'IOTML_COD', 'RML'] },
    { id: 'class_aiml_b', name: 'III AIML - B', studentCount: 60, subjectRequirements: ['TL', 'DMBI', 'PE_GRP', 'OE', 'UHV', 'TL_LAB', 'PW', 'CTV', 'IAS_COD', 'IOTML_COD', 'RML'] }
];

const A_ID = 'class_a';
const R_A = 'r_208';

const CLASS_A_ENTRIES = [
    { id: 'm0', day: 0, slotId: 0, subjectId: 'DMBI', facultyId: 'f_charanya', roomId: R_A, classGroupId: A_ID, isLocked: true },
    { id: 'm1', day: 0, slotId: 1, subjectId: 'TL', facultyId: 'f_natesan', roomId: R_A, classGroupId: A_ID, isLocked: true },
    { id: 'm2', day: 0, slotId: 2, subjectId: 'OE', facultyId: 'f_natesan', roomId: R_A, classGroupId: A_ID, isLocked: true },
    { id: 'm3', day: 0, slotId: 3, subjectId: 'OE', facultyId: 'f_natesan', roomId: R_A, classGroupId: A_ID, isLocked: true },
    { id: 'm4', day: 0, slotId: 4, subjectId: 'IAS_COD', facultyId: 'f_renu', roomId: R_A, classGroupId: A_ID, isLocked: true },
    { id: 'm5', day: 0, slotId: 5, subjectId: 'CTV', facultyId: 'f_kannan', roomId: R_A, classGroupId: A_ID, isLocked: true },
    { id: 'm6', day: 0, slotId: 6, subjectId: 'PE_GRP', facultyId: 'f_arun', roomId: R_A, classGroupId: A_ID, isLocked: true },
];

const generateShiftedEntries = (baseEntries, daysShift, classId, theoryRoomId, labRoomId, facultyMap) => {
    return baseEntries.map(e => {
        const newDay = (e.day + daysShift) % 6;
        let newRoom = e.roomId;
        if (e.roomId === 'r_208') newRoom = theoryRoomId;
        else if (e.roomId === 'l_cc1') newRoom = labRoomId;

        let newFaculty = e.facultyId;
        if (facultyMap && facultyMap[e.facultyId]) {
            newFaculty = facultyMap[e.facultyId];
        }

        return {
            ...e,
            id: `${classId}_d${newDay}_s${e.slotId}`,
            classGroupId: classId,
            day: newDay,
            roomId: newRoom,
            facultyId: newFaculty,
            isLocked: true,
            _id: undefined
        };
    });
};

const bFacultyMap = { 'f_natesan': 'f_senthil' };
const CLASS_B_ENTRIES = generateShiftedEntries(CLASS_A_ENTRIES, 1, 'class_b', 'r_209', 'l_cc7', bFacultyMap);

const cFacultyMap = { 'f_natesan': 'f_charanya' };
const CLASS_C_ENTRIES = generateShiftedEntries(CLASS_A_ENTRIES, 2, 'class_c', 'r_213', 'l_cc9', cFacultyMap);

const aimlFacultyMap = {
    'f_natesan': 'f_suresh',
    'f_ramya': 'f_suresh',
    'f_charanya': 'f_deepa',
    'f_arun': 'f_karthik',
    'f_kayal': 'f_karthik',
    'f_senthil': 'f_divya',
    'f_kannan': 'f_divya',
    'f_suba': 'f_divya',
    'f_mohan': 'f_balaji',
    'f_renu': 'f_balaji',
};

const CLASS_AIML_A_ENTRIES = generateShiftedEntries(CLASS_A_ENTRIES, 3, 'class_aiml_a', 'r_214', 'l_cc1', aimlFacultyMap);
const CLASS_AIML_B_ENTRIES = generateShiftedEntries(CLASS_A_ENTRIES, 4, 'class_aiml_b', 'r_215', 'l_cc7', aimlFacultyMap);

const PRESET_ENTRIES = [
    ...CLASS_A_ENTRIES,
    ...CLASS_B_ENTRIES,
    ...CLASS_C_ENTRIES,
    ...CLASS_AIML_A_ENTRIES,
    ...CLASS_AIML_B_ENTRIES
];

const seedData = async () => {
    try {
        await Faculty.deleteMany({});
        await Subject.deleteMany({});
        await Room.deleteMany({});
        await ClassGroup.deleteMany({});
        await ScheduleEntry.deleteMany({});

        await Faculty.insertMany(INITIAL_FACULTY);
        await Subject.insertMany(INITIAL_SUBJECTS);
        await Room.insertMany(INITIAL_ROOMS);
        await ClassGroup.insertMany(INITIAL_CLASSES);
        await ScheduleEntry.insertMany(PRESET_ENTRIES);

        console.log('✅ Data Seeded Successfully');
        process.exit();
    } catch (err) {
        console.error('❌ Seeding Error:', err);
        process.exit(1);
    }
};

seedData();
