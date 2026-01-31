import { TimeSlot, SubjectType, RoomType, Faculty, Subject, Room, ClassGroup, ScheduleEntry } from './types';

export const DATA_VERSION = '2.0';

// Time Slots
export const TIME_SLOTS: TimeSlot[] = [
  { id: 0, startTime: '08:45', endTime: '09:35', isBreak: false },
  { id: 1, startTime: '09:35', endTime: '10:25', isBreak: false },
  { id: 99, startTime: '10:25', endTime: '10:45', isBreak: true, label: 'Break' },
  { id: 2, startTime: '10:45', endTime: '11:35', isBreak: false },
  { id: 3, startTime: '11:35', endTime: '12:25', isBreak: false },
  { id: 98, startTime: '12:25', endTime: '13:25', isBreak: true, label: 'Lunch' },
  { id: 4, startTime: '13:25', endTime: '14:15', isBreak: false },
  { id: 5, startTime: '14:15', endTime: '15:05', isBreak: false },
  { id: 97, startTime: '15:05', endTime: '15:25', isBreak: true, label: 'Break' },
  { id: 6, startTime: '15:25', endTime: '16:15', isBreak: false },
];

export const TEACHING_SLOTS = TIME_SLOTS.filter(t => !t.isBreak);
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const INITIAL_SUBJECTS: Subject[] = [
  { id: 'TL', name: 'Transfer Learning (22ALT61)', credits: 5, type: SubjectType.THEORY, year: 'III', continuousSessions: 1 },
  { id: 'DMBI', name: 'Data Modeling & BI (22ADT61)', credits: 5, type: SubjectType.THEORY, year: 'III', continuousSessions: 1 },
  { id: 'PE_GRP', name: 'Prof. Elective (MVDA/IS/RML)', credits: 5, type: SubjectType.THEORY, year: 'III', continuousSessions: 1 },
  { id: 'OE', name: 'Open Elective II', credits: 4, type: SubjectType.THEORY, year: 'III', continuousSessions: 2 },
  { id: 'UHV', name: 'Universal Human Values (22GET31)', credits: 2, type: SubjectType.THEORY, year: 'III', continuousSessions: 1 },
  { id: 'TL_LAB', name: 'Transfer Learning Lab (22ALL61)', credits: 3, type: SubjectType.LAB, year: 'III', continuousSessions: 3 },
  { id: 'PW', name: 'Project Work I (22ADP62)', credits: 6, type: SubjectType.LAB, year: 'III', continuousSessions: 2 },
  { id: 'CTV', name: 'Comp. Test & Viva (22GEP61)', credits: 5, type: SubjectType.THEORY, year: 'III', continuousSessions: 2 },
  { id: 'IAS_COD', name: 'IAS / COD Lab', credits: 3, type: SubjectType.LAB, year: 'III', continuousSessions: 3 },
  { id: 'IOTML_COD', name: 'IOTML / COD Lab', credits: 3, type: SubjectType.LAB, year: 'III', continuousSessions: 3 },
  { id: 'RML', name: 'R Prog for ML', credits: 1, type: SubjectType.THEORY, year: 'III', continuousSessions: 1 },
  { id: 'DAA', name: 'Design & Analysis of Algo (24ADT41)', credits: 5, type: SubjectType.THEORY, year: 'II', continuousSessions: 1 },
  { id: 'WT', name: 'Web Technology (24ADC41)', credits: 4, type: SubjectType.THEORY, year: 'II', continuousSessions: 1 },
  { id: 'OS', name: 'Operating Systems (24ADT42)', credits: 5, type: SubjectType.THEORY, year: 'II', continuousSessions: 1 },
  { id: 'DL', name: 'Deep Learning (24ALC41)', credits: 6, type: SubjectType.THEORY, year: 'II', continuousSessions: 1 },
  { id: 'DBMS', name: 'Database Mgmt Systems (24ADT43)', credits: 4, type: SubjectType.THEORY, year: 'II', continuousSessions: 1 },
  { id: 'DMP', name: 'Disaster Mgmt (Preparedness)', credits: 2, type: SubjectType.THEORY, year: 'II', continuousSessions: 1 },
  { id: 'MP', name: 'Mini Project - II (24GEP41)', credits: 2, type: SubjectType.LAB, year: 'II', continuousSessions: 2 },
  { id: 'MH', name: 'Mentor Hour', credits: 1, type: SubjectType.THEORY, year: 'II', continuousSessions: 1 },
  { id: 'SPD', name: 'Student Personality Dev', credits: 1, type: SubjectType.THEORY, year: 'II', continuousSessions: 1 },
  { id: 'PST', name: 'Prof. Skill Training (PST-I)', credits: 4, type: SubjectType.THEORY, year: 'II', continuousSessions: 1 },
  { id: 'DBMS_LAB', name: 'DBMS Laboratory (24ADL41)', credits: 2, type: SubjectType.LAB, year: 'II', continuousSessions: 2 },
  { id: 'WT_LAB', name: 'Web Tech Lab', credits: 2, type: SubjectType.LAB, year: 'II', continuousSessions: 2 },
  { id: 'CSL_LAB', name: 'Comm. Skills Lab (24EGL31)', credits: 2, type: SubjectType.LAB, year: 'II', continuousSessions: 2 },
];

export const INITIAL_FACULTY: Faculty[] = [
  { id: 'f_natesan', name: 'Dr. P. Natesan', subjectsHandled: ['TL', 'TL_LAB', 'OE'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 18, year: 'III' },
  { id: 'f_charanya', name: 'Ms. J. Charanya', subjectsHandled: ['DMBI', 'DMBI_LAB', 'TL'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 18, year: 'III' },
  { id: 'f_senthil', name: 'Ms. K. Senthilvadivu', subjectsHandled: ['PE_GRP', 'RML', 'PW', 'TL'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 18, year: 'III' },
  { id: 'f_arun', name: 'Mr. R. Arunkumar', subjectsHandled: ['PE_GRP', 'MVDA'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 18, year: 'III' },
  { id: 'f_kayal', name: 'Dr. S. Kayalvili', subjectsHandled: ['PE_GRP', 'IS'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 18, year: 'III' },
  { id: 'f_suba', name: 'Ms. R. Subapriya', subjectsHandled: ['UHV'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 12, year: 'III' },
  { id: 'f_ramya', name: 'Ms. M. Ramyasri', subjectsHandled: ['TL_LAB', 'TL', 'DMBI'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 20, year: 'III' },
  { id: 'f_mohan', name: 'Ms. M. Mohanarasi', subjectsHandled: ['IOTML_COD', 'IOTML'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 20, year: 'III' },
  { id: 'f_varun', name: 'Mr. V. Arun Antony', subjectsHandled: ['IAS_COD', 'IS'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 20, year: 'III' },
  { id: 'f_renu', name: 'Ms. A. S. Renugadevi', subjectsHandled: ['IAS_COD', 'COD'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 20, year: 'III' },
  { id: 'f_kannan', name: 'Mr. N. Kannan', subjectsHandled: ['CTV', 'PW'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 18, year: 'III' },
  { id: 'f_kala', name: 'Dr. K. S. Kalaivani', subjectsHandled: ['TL', 'OE'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 18, year: 'III' },
  { id: 'f_vimala', name: 'Dr. M. Vimaladevi', subjectsHandled: ['DMBI', 'PE_GRP'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 18, year: 'III' },
  { id: 'f_keerthi', name: 'Ms. S. Keerthika', subjectsHandled: ['UHV'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 18, year: 'III' },
  { id: 'f_suresh', name: 'Dr. M. Suresh', subjectsHandled: ['TL', 'TL_LAB'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 20, year: 'III' },
  { id: 'f_deepa', name: 'Ms. S. Deepa', subjectsHandled: ['DMBI', 'DMBI_LAB'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 20, year: 'III' },
  { id: 'f_karthik', name: 'Mr. D. Karthik', subjectsHandled: ['PE_GRP', 'OE', 'RML'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 20, year: 'III' },
  { id: 'f_divya', name: 'Ms. R. Divya', subjectsHandled: ['PW', 'CTV', 'UHV'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 20, year: 'III' },
  { id: 'f_balaji', name: 'Mr. K. Balaji', subjectsHandled: ['IOTML_COD', 'IAS_COD'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 20, year: 'III' },
  { id: 'f_supp_pw1', name: 'Dr. Project Coord A', subjectsHandled: ['PW', 'CTV'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 15, year: 'III' },
  { id: 'f_supp_pw2', name: 'Dr. Project Coord B', subjectsHandled: ['PW', 'CTV'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 15, year: 'III' },
  { id: 'f_supp_tl', name: 'Ms. TL Support', subjectsHandled: ['TL', 'TL_LAB'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 15, year: 'III' },
  { id: 'f_supp_dmbi', name: 'Mr. DMBI Support', subjectsHandled: ['DMBI', 'DMBI_LAB'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 15, year: 'III' },
  { id: 'f_aiml_b_fac', name: 'Mr. K. Ravi (AIML B)', subjectsHandled: ['TL', 'TL_LAB', 'OE'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 20, year: 'III' },
  { id: 'f_dsathya', name: 'Ms. D. Sathya', subjectsHandled: ['WT', 'WT_LAB'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 20, year: 'III' },
  { id: 'f_latha', name: 'Dr. R. S. Latha', subjectsHandled: ['DL'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 16, year: 'II' },
  { id: 'f_harini', name: 'Ms. M. Harini', subjectsHandled: ['OS'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 16, year: 'II' },
  { id: 'f_thanga', name: 'Ms. R. Thangamani', subjectsHandled: ['DAA', 'DL', 'DBMS_LAB'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 22, year: 'II' },
  { id: 'f_gayathri', name: 'Ms. S. Gayathri', subjectsHandled: ['DBMS', 'DBMS_LAB', 'PST', 'MH'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 22, year: 'II' },
  { id: 'f_pramya', name: 'Ms. P. Ramya', subjectsHandled: ['SPD'], unavailableSlots: [], maxHoursPerDay: 2, maxHoursPerWeek: 10, year: 'II' },
  { id: 'f_vignesh', name: 'Mr. N. Vigneshwaran', subjectsHandled: ['DMP', 'PST'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 18, year: 'II' },
  { id: 'f_rajalakshmi', name: 'Ms. A. Rajalakshmi', subjectsHandled: ['CSL_LAB'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 20, year: 'II' },
  { id: 'f_neela', name: 'Mr. M. Neelamegan', subjectsHandled: ['WT', 'DBMS_LAB'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 20, year: 'II' },
  { id: 'f_takarthik', name: 'Dr. T. A. Karthikeyan', subjectsHandled: ['PST', 'OS', 'DL', 'MP'], unavailableSlots: [], maxHoursPerDay: 6, maxHoursPerWeek: 24, year: 'II' },
  { id: 'f_shangavi', name: 'Ms. S. Shangavi', subjectsHandled: ['DBMS', 'DBMS_LAB', 'MP', 'SPD', 'PST', 'MH'], unavailableSlots: [], maxHoursPerDay: 6, maxHoursPerWeek: 24, year: 'II' },
  { id: 'f_priyanka', name: 'Dr. S. Priyanka', subjectsHandled: ['DAA', 'DL', 'MH', 'SPD', 'PST'], unavailableSlots: [], maxHoursPerDay: 6, maxHoursPerWeek: 24, year: 'II' },
  { id: 'f_bala', name: 'Ms. G. Balashanthi', subjectsHandled: ['MP', 'WT'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 20, year: 'II' },
  { id: 'f_jaya', name: 'Ms. P. Jayadharshini', subjectsHandled: ['MP', 'DL'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 20, year: 'II' },
  { id: 'f_new_os', name: 'Mr. S. Kumar (OS)', subjectsHandled: ['OS'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 12, year: 'II' },
  { id: 'f_new_daa', name: 'Ms. K. Anita (DAA)', subjectsHandled: ['DAA'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 12, year: 'II' },
  { id: 'f_supp_skills_ii', name: 'Ms. S. Prithey (Skills)', subjectsHandled: ['PST', 'SPD', 'MH'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 20, year: 'II' },
  { id: 'f_nalini', name: 'Dr. C. Nalini', subjectsHandled: ['DAA'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 18, year: 'II' },
  { id: 'f_kanimozhi', name: 'Ms. N. Kanimozhi', subjectsHandled: ['WT', 'WT_LAB'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 20, year: 'II' },
  { id: 'f_bkalaivani', name: 'Ms. B. Kalaivani', subjectsHandled: ['OS', 'DBMS_LAB', 'PST'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 20, year: 'II' },
  { id: 'f_santhiya', name: 'Ms. S. Santhiya', subjectsHandled: ['DL'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 18, year: 'II' },
  { id: 'f_mohanasundari', name: 'Dr. M. Mohanasundari', subjectsHandled: ['DBMS', 'DBMS_LAB', 'MH', 'PST'], unavailableSlots: [], maxHoursPerDay: 6, maxHoursPerWeek: 22, year: 'II' },
  { id: 'f_ksathya', name: 'Dr. K. Sathya', subjectsHandled: ['DMP', 'WT'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 18, year: 'II' },
  { id: 'f_abhila', name: 'Ms. O. Abhila Anju', subjectsHandled: ['MP'], unavailableSlots: [], maxHoursPerDay: 4, maxHoursPerWeek: 18, year: 'II' },
  { id: 'f_salma', name: 'Dr. I. Salma', subjectsHandled: ['CSL_LAB'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 20, year: 'II' },
  { id: 'f_vanmathi', name: 'Ms. A. Vanmathi', subjectsHandled: ['WT', 'PST'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 20, year: 'II' },
  { id: 'f_renuka', name: 'Ms. N. Renuka', subjectsHandled: ['PST'], unavailableSlots: [], maxHoursPerDay: 5, maxHoursPerWeek: 20, year: 'II' },
];

export const INITIAL_ROOMS: Room[] = [
  { id: 'r_208', name: 'AAB 208 (III-A)', type: RoomType.CLASSROOM, capacity: 65 },
  { id: 'r_209', name: 'AAB 209 (III-B)', type: RoomType.CLASSROOM, capacity: 65 },
  { id: 'r_213', name: 'AAB 213 (III-C)', type: RoomType.CLASSROOM, capacity: 65 },
  { id: 'r_214', name: 'AAB 214 (III-AIML A)', type: RoomType.CLASSROOM, capacity: 65 },
  { id: 'r_215', name: 'AAB 215 (III-AIML B)', type: RoomType.CLASSROOM, capacity: 65 },
  { id: 'r_301', name: 'AAB 301 (II-A)', type: RoomType.CLASSROOM, capacity: 65 },
  { id: 'r_302', name: 'AAB 302 (II-B)', type: RoomType.CLASSROOM, capacity: 65 },
  { id: 'r_311', name: 'AAB 311 (II-C)', type: RoomType.CLASSROOM, capacity: 65 },
  { id: 'r_201', name: 'AAB 201 (II-AIML)', type: RoomType.CLASSROOM, capacity: 65 },
  { id: 'l_cc1', name: 'CC1 & CC2', type: RoomType.LAB, capacity: 80 },
  { id: 'l_cc5', name: 'CC5 & CC6', type: RoomType.LAB, capacity: 80 },
  { id: 'l_cc7', name: 'CC7 & CC8', type: RoomType.LAB, capacity: 80 },
  { id: 'l_cc9', name: 'CC9 & CC10', type: RoomType.LAB, capacity: 80 },
  { id: 'l_cc11', name: 'CC11 & CC12', type: RoomType.LAB, capacity: 80 },
  { id: 'l_av', name: 'Audio Visual Lab', type: RoomType.LAB, capacity: 70 },
  { id: 'l_dbms', name: 'DBMS Lab', type: RoomType.LAB, capacity: 70 },
];

export const INITIAL_CLASSES: ClassGroup[] = [
  { id: 'class_a', name: 'III AIDS - A', studentCount: 60, subjectRequirements: ['TL', 'DMBI', 'PE_GRP', 'OE', 'UHV', 'TL_LAB', 'PW', 'CTV', 'IAS_COD', 'IOTML_COD', 'RML'] },
  { id: 'class_b', name: 'III AIDS - B', studentCount: 60, subjectRequirements: ['TL', 'DMBI', 'PE_GRP', 'OE', 'UHV', 'TL_LAB', 'PW', 'CTV', 'IAS_COD', 'IOTML_COD', 'RML'] },
  { id: 'class_c', name: 'III AIDS - C', studentCount: 60, subjectRequirements: ['TL', 'DMBI', 'PE_GRP', 'OE', 'UHV', 'TL_LAB', 'PW', 'CTV', 'IAS_COD', 'IOTML_COD', 'RML'] },
  { id: 'class_aiml_a', name: 'III AIML - A', studentCount: 60, subjectRequirements: ['TL', 'DMBI', 'PE_GRP', 'OE', 'UHV', 'TL_LAB', 'PW', 'CTV', 'IAS_COD', 'IOTML_COD', 'RML'] },
  { id: 'class_aiml_b', name: 'III AIML - B', studentCount: 60, subjectRequirements: ['TL', 'DMBI', 'PE_GRP', 'OE', 'UHV', 'TL_LAB', 'PW', 'CTV', 'IAS_COD', 'IOTML_COD', 'RML'] },
  { id: 'class_ii_a', name: 'II AIDS - A', studentCount: 60, subjectRequirements: ['DAA', 'WT', 'OS', 'DL', 'DBMS', 'DMP', 'MP', 'MH', 'SPD', 'PST', 'DBMS_LAB', 'WT_LAB', 'CSL_LAB'] },
  { id: 'class_ii_b', name: 'II AIDS - B', studentCount: 60, subjectRequirements: ['DAA', 'WT', 'OS', 'DL', 'DBMS', 'DMP', 'MP', 'MH', 'SPD', 'PST', 'DBMS_LAB', 'WT_LAB', 'CSL_LAB'] },
  { id: 'class_ii_c', name: 'II AIDS - C', studentCount: 60, subjectRequirements: ['DAA', 'WT', 'OS', 'DL', 'DBMS', 'DMP', 'MP', 'MH', 'SPD', 'PST', 'DBMS_LAB', 'WT_LAB', 'CSL_LAB'] },
  { id: 'class_ii_aiml', name: 'II AIML', studentCount: 60, subjectRequirements: ['DAA', 'WT', 'OS', 'DL', 'DBMS', 'DMP', 'MP', 'MH', 'SPD', 'PST', 'DBMS_LAB', 'WT_LAB', 'CSL_LAB'] }
];

export const CLASS_HOME_ROOMS: Record<string, string> = {
  'class_a': 'r_208', 'class_b': 'r_209', 'class_c': 'r_213', 'class_aiml_a': 'r_214', 'class_aiml_b': 'r_215',
  'class_ii_a': 'r_301', 'class_ii_b': 'r_302', 'class_ii_c': 'r_311', 'class_ii_aiml': 'r_201',
};

export const ELECTIVE_SUBJECTS = ['OE', 'PE_GRP'];

const generateShiftedEntries = (baseEntries: ScheduleEntry[], daysShift: number, classId: string, theoryRoomId: string, labRoomId: string, facultyMap?: Record<string, string>): ScheduleEntry[] => {
  return baseEntries.map(e => {
    const newDay = (e.day + daysShift) % 6;
    let newRoom = e.roomId;
    if (e.roomId === 'r_208' || e.roomId === 'r_301') newRoom = theoryRoomId;
    let newFaculty = e.facultyId;
    if (facultyMap && facultyMap[e.facultyId]) newFaculty = facultyMap[e.facultyId];
    return { ...e, id: `${classId}_d${newDay}_s${e.slotId}`, classGroupId: classId, day: newDay, roomId: newRoom, facultyId: newFaculty, isLocked: true };
  });
};

const A_ID = 'class_a'; const R_A = 'r_208';
const CLASS_A_ENTRIES: ScheduleEntry[] = [
  // Monday
  { id: 'm0', day: 0, slotId: 0, subjectId: 'DMBI', facultyId: 'f_charanya', roomId: R_A, classGroupId: A_ID, isLocked: true },
  { id: 'm1', day: 0, slotId: 1, subjectId: 'TL', facultyId: 'f_natesan', roomId: R_A, classGroupId: A_ID, isLocked: true },
  { id: 'm2', day: 0, slotId: 2, subjectId: 'OE', facultyId: 'f_natesan', roomId: R_A, classGroupId: A_ID, isLocked: true },
  { id: 'm3', day: 0, slotId: 3, subjectId: 'OE', facultyId: 'f_natesan', roomId: R_A, classGroupId: A_ID, isLocked: true },
  { id: 'm4', day: 0, slotId: 4, subjectId: 'PE_GRP', facultyId: 'f_arun', roomId: R_A, classGroupId: A_ID, isLocked: true },
  { id: 'm5', day: 0, slotId: 5, subjectId: 'CTV', facultyId: 'f_kannan', roomId: R_A, classGroupId: A_ID, isLocked: true },
  { id: 'm6', day: 0, slotId: 6, subjectId: 'UHV', facultyId: 'f_suba', roomId: R_A, classGroupId: A_ID, isLocked: true },
  // Tuesday
  { id: 't0', day: 1, slotId: 0, subjectId: 'TL', facultyId: 'f_natesan', roomId: R_A, classGroupId: A_ID, isLocked: true },
  { id: 't1', day: 1, slotId: 1, subjectId: 'DMBI', facultyId: 'f_charanya', roomId: R_A, classGroupId: A_ID, isLocked: true },
  { id: 't2', day: 1, slotId: 2, subjectId: 'PE_GRP', facultyId: 'f_arun', roomId: R_A, classGroupId: A_ID, isLocked: true },
  { id: 't3', day: 1, slotId: 3, subjectId: 'PE_GRP', facultyId: 'f_arun', roomId: R_A, classGroupId: A_ID, isLocked: true },
  { id: 't4', day: 1, slotId: 4, subjectId: 'CTV', facultyId: 'f_kannan', roomId: R_A, classGroupId: A_ID, isLocked: true },
  { id: 't5', day: 1, slotId: 5, subjectId: 'TL_LAB', facultyId: 'f_natesan', roomId: 'l_cc1', classGroupId: A_ID, isLocked: true },
  { id: 't6', day: 1, slotId: 6, subjectId: 'TL_LAB', facultyId: 'f_natesan', roomId: 'l_cc1', classGroupId: A_ID, isLocked: true },
  // Wednesday
  { id: 'w0', day: 2, slotId: 0, subjectId: 'TL_LAB', facultyId: 'f_natesan', roomId: 'l_cc1', classGroupId: A_ID, isLocked: true },
  { id: 'w1', day: 2, slotId: 1, subjectId: 'DMBI', facultyId: 'f_charanya', roomId: R_A, classGroupId: A_ID, isLocked: true },
  { id: 'w2', day: 2, slotId: 2, subjectId: 'TL', facultyId: 'f_ramya', roomId: R_A, classGroupId: A_ID, isLocked: true },
  { id: 'w3', day: 2, slotId: 3, subjectId: 'PE_GRP', facultyId: 'f_senthil', roomId: R_A, classGroupId: A_ID, isLocked: true },
  { id: 'w4', day: 2, slotId: 4, subjectId: 'IAS_COD', facultyId: 'f_renu', roomId: 'l_cc5', classGroupId: A_ID, isLocked: true },
  { id: 'w5', day: 2, slotId: 5, subjectId: 'IAS_COD', facultyId: 'f_renu', roomId: 'l_cc5', classGroupId: A_ID, isLocked: true },
  { id: 'w6', day: 2, slotId: 6, subjectId: 'RML', facultyId: 'f_senthil', roomId: R_A, classGroupId: A_ID, isLocked: true },
  // Thursday
  { id: 'th0', day: 3, slotId: 0, subjectId: 'DMBI', facultyId: 'f_charanya', roomId: R_A, classGroupId: A_ID, isLocked: true },
  { id: 'th1', day: 3, slotId: 1, subjectId: 'TL', facultyId: 'f_ramya', roomId: R_A, classGroupId: A_ID, isLocked: true },
  { id: 'th2', day: 3, slotId: 2, subjectId: 'PE_GRP', facultyId: 'f_senthil', roomId: R_A, classGroupId: A_ID, isLocked: true },
  { id: 'th3', day: 3, slotId: 3, subjectId: 'CTV', facultyId: 'f_kannan', roomId: R_A, classGroupId: A_ID, isLocked: true },
  { id: 'th4', day: 3, slotId: 4, subjectId: 'PW', facultyId: 'f_senthil', roomId: 'l_cc7', classGroupId: A_ID, isLocked: true },
  { id: 'th5', day: 3, slotId: 5, subjectId: 'PW', facultyId: 'f_senthil', roomId: 'l_cc7', classGroupId: A_ID, isLocked: true },
  { id: 'th6', day: 3, slotId: 6, subjectId: 'UHV', facultyId: 'f_suba', roomId: R_A, classGroupId: A_ID, isLocked: true },
  // Friday
  { id: 'f0', day: 4, slotId: 0, subjectId: 'DMBI', facultyId: 'f_charanya', roomId: R_A, classGroupId: A_ID, isLocked: true },
  { id: 'f1', day: 4, slotId: 1, subjectId: 'TL', facultyId: 'f_ramya', roomId: R_A, classGroupId: A_ID, isLocked: true },
  { id: 'f2', day: 4, slotId: 2, subjectId: 'CTV', facultyId: 'f_kannan', roomId: R_A, classGroupId: A_ID, isLocked: true },
  { id: 'f3', day: 4, slotId: 3, subjectId: 'OE', facultyId: 'f_kala', roomId: R_A, classGroupId: A_ID, isLocked: true },
  { id: 'f4', day: 4, slotId: 4, subjectId: 'IOTML_COD', facultyId: 'f_mohan', roomId: 'l_cc9', classGroupId: A_ID, isLocked: true },
  { id: 'f5', day: 4, slotId: 5, subjectId: 'IOTML_COD', facultyId: 'f_mohan', roomId: 'l_cc9', classGroupId: A_ID, isLocked: true },
  { id: 'f6', day: 4, slotId: 6, subjectId: 'IOTML_COD', facultyId: 'f_mohan', roomId: 'l_cc9', classGroupId: A_ID, isLocked: true },
  // Saturday
  { id: 's0', day: 5, slotId: 0, subjectId: 'PE_GRP', facultyId: 'f_arun', roomId: R_A, classGroupId: A_ID, isLocked: true },
  { id: 's1', day: 5, slotId: 1, subjectId: 'TL', facultyId: 'f_ramya', roomId: R_A, classGroupId: A_ID, isLocked: true },
  { id: 's2', day: 5, slotId: 2, subjectId: 'DMBI', facultyId: 'f_vimala', roomId: R_A, classGroupId: A_ID, isLocked: true },
  { id: 's3', day: 5, slotId: 3, subjectId: 'OE', facultyId: 'f_kala', roomId: R_A, classGroupId: A_ID, isLocked: true },
  { id: 's4', day: 5, slotId: 4, subjectId: 'PW', facultyId: 'f_kannan', roomId: 'l_cc11', classGroupId: A_ID, isLocked: true },
  { id: 's5', day: 5, slotId: 5, subjectId: 'PW', facultyId: 'f_kannan', roomId: 'l_cc11', classGroupId: A_ID, isLocked: true },
  { id: 's6', day: 5, slotId: 6, subjectId: 'CTV', facultyId: 'f_divya', roomId: R_A, classGroupId: A_ID, isLocked: true },
];
const bFacultyMap: Record<string, string> = {
  'f_natesan': 'f_supp_tl', 'f_charanya': 'f_vimala', 'f_arun': 'f_kayal',
  'f_suba': 'f_keerthi', 'f_ramya': 'f_suresh', 'f_renu': 'f_varun',
  'f_mohan': 'f_balaji', 'f_senthil': 'f_karthik', 'f_kannan': 'f_supp_pw1',
  'f_kala': 'f_karthik', 'f_vimala': 'f_deepa', 'f_divya': 'f_supp_pw2'
};
const CLASS_B_ENTRIES = generateShiftedEntries(CLASS_A_ENTRIES, 1, 'class_b', 'r_209', 'l_cc7', bFacultyMap);
const cFacultyMap: Record<string, string> = {
  'f_natesan': 'f_kala', 'f_charanya': 'f_deepa', 'f_arun': 'f_vimala',
  'f_suba': 'f_divya', 'f_ramya': 'f_charanya', 'f_renu': 'f_balaji',
  'f_mohan': 'f_varun', 'f_senthil': 'f_supp_pw1', 'f_kannan': 'f_supp_pw2',
  'f_kala': 'f_natesan', 'f_vimala': 'f_supp_dmbi', 'f_divya': 'f_keerthi'
};
const CLASS_C_ENTRIES = generateShiftedEntries(CLASS_A_ENTRIES, 2, 'class_c', 'r_213', 'l_cc9', cFacultyMap);
const aimlAFacultyMap: Record<string, string> = {
  'f_natesan': 'f_suresh', 'f_charanya': 'f_supp_dmbi', 'f_arun': 'f_karthik',
  'f_suba': 'f_keerthi', 'f_ramya': 'f_suresh', 'f_renu': 'f_balaji',
  'f_mohan': 'f_balaji', 'f_senthil': 'f_divya', 'f_kannan': 'f_divya',
  'f_kala': 'f_karthik', 'f_vimala': 'f_deepa', 'f_divya': 'f_supp_pw1'
};
const CLASS_AIML_A_ENTRIES = generateShiftedEntries(CLASS_A_ENTRIES, 3, 'class_aiml_a', 'r_214', 'l_cc1', aimlAFacultyMap);
const aimlBFacultyMap: Record<string, string> = {
  'f_natesan': 'f_aiml_b_fac', 'f_charanya': 'f_deepa', 'f_arun': 'f_karthik',
  'f_suba': 'f_keerthi', 'f_ramya': 'f_aiml_b_fac', 'f_renu': 'f_balaji',
  'f_mohan': 'f_balaji', 'f_senthil': 'f_supp_pw2', 'f_kannan': 'f_supp_pw1',
  'f_kala': 'f_karthik', 'f_vimala': 'f_supp_dmbi', 'f_divya': 'f_keerthi'
};
const CLASS_AIML_B_ENTRIES = generateShiftedEntries(CLASS_A_ENTRIES, 4, 'class_aiml_b', 'r_215', 'l_cc7', aimlBFacultyMap);

const II_A_ID = 'class_ii_a'; const II_R_A = 'r_301';
const CLASS_II_A_ENTRIES: ScheduleEntry[] = [
  { id: 'ii_a_m0', day: 0, slotId: 0, subjectId: 'DL', facultyId: 'f_latha', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_m1', day: 0, slotId: 1, subjectId: 'OS', facultyId: 'f_harini', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_m2', day: 0, slotId: 2, subjectId: 'DAA', facultyId: 'f_thanga', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_m3', day: 0, slotId: 3, subjectId: 'DBMS', facultyId: 'f_gayathri', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_m4', day: 0, slotId: 4, subjectId: 'DMP', facultyId: 'f_vignesh', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_m5', day: 0, slotId: 5, subjectId: 'SPD', facultyId: 'f_pramya', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_m6', day: 0, slotId: 6, subjectId: 'MH', facultyId: 'f_gayathri', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_t0', day: 1, slotId: 0, subjectId: 'DBMS', facultyId: 'f_gayathri', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_t1', day: 1, slotId: 1, subjectId: 'DL', facultyId: 'f_latha', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_t2', day: 1, slotId: 2, subjectId: 'PST', facultyId: 'f_gayathri', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_t3', day: 1, slotId: 3, subjectId: 'PST', facultyId: 'f_gayathri', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_t4', day: 1, slotId: 4, subjectId: 'DAA', facultyId: 'f_thanga', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_t5', day: 1, slotId: 5, subjectId: 'WT_LAB', facultyId: 'f_dsathya', roomId: 'l_cc5', classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_t6', day: 1, slotId: 6, subjectId: 'WT_LAB', facultyId: 'f_dsathya', roomId: 'l_cc5', classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_w0', day: 2, slotId: 0, subjectId: 'DL', facultyId: 'f_latha', roomId: 'l_cc1', classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_w1', day: 2, slotId: 1, subjectId: 'DL', facultyId: 'f_latha', roomId: 'l_cc1', classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_w2', day: 2, slotId: 2, subjectId: 'OS', facultyId: 'f_harini', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_w3', day: 2, slotId: 3, subjectId: 'WT', facultyId: 'f_dsathya', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_w4', day: 2, slotId: 4, subjectId: 'PST', facultyId: 'f_vignesh', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_w5', day: 2, slotId: 5, subjectId: 'DL', facultyId: 'f_latha', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_th0', day: 3, slotId: 0, subjectId: 'WT', facultyId: 'f_dsathya', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_th1', day: 3, slotId: 1, subjectId: 'DAA', facultyId: 'f_thanga', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_th2', day: 3, slotId: 2, subjectId: 'OS', facultyId: 'f_harini', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_th3', day: 3, slotId: 3, subjectId: 'DBMS', facultyId: 'f_gayathri', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_th4', day: 3, slotId: 4, subjectId: 'PST', facultyId: 'f_vignesh', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_th5', day: 3, slotId: 5, subjectId: 'CSL_LAB', facultyId: 'f_rajalakshmi', roomId: 'l_av', classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_th6', day: 3, slotId: 6, subjectId: 'CSL_LAB', facultyId: 'f_rajalakshmi', roomId: 'l_av', classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_f0', day: 4, slotId: 0, subjectId: 'DAA', facultyId: 'f_thanga', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_f1', day: 4, slotId: 1, subjectId: 'DBMS_LAB', facultyId: 'f_gayathri', roomId: 'l_cc5', classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_f2', day: 4, slotId: 2, subjectId: 'DBMS_LAB', facultyId: 'f_gayathri', roomId: 'l_cc5', classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_f3', day: 4, slotId: 3, subjectId: 'DL', facultyId: 'f_latha', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_f4', day: 4, slotId: 4, subjectId: 'OS', facultyId: 'f_harini', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_f5', day: 4, slotId: 5, subjectId: 'WT', facultyId: 'f_dsathya', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_s0', day: 5, slotId: 0, subjectId: 'DBMS', facultyId: 'f_gayathri', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_s1', day: 5, slotId: 1, subjectId: 'DAA', facultyId: 'f_thanga', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_s2', day: 5, slotId: 2, subjectId: 'OS', facultyId: 'f_harini', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_s3', day: 5, slotId: 3, subjectId: 'WT', facultyId: 'f_dsathya', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_s4', day: 5, slotId: 4, subjectId: 'DMP', facultyId: 'f_vignesh', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_s5', day: 5, slotId: 5, subjectId: 'MP', facultyId: 'f_bala', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
  { id: 'ii_a_s6', day: 5, slotId: 6, subjectId: 'MP', facultyId: 'f_bala', roomId: II_R_A, classGroupId: II_A_ID, isLocked: true },
];

const iiBFacultyMap: Record<string, string> = { 'f_latha': 'f_thanga', 'f_harini': 'f_takarthik', 'f_thanga': 'f_priyanka', 'f_gayathri': 'f_shangavi', 'f_vignesh': 'f_supp_skills_ii', 'f_pramya': 'f_supp_skills_ii', 'f_dsathya': 'f_neela', 'f_rajalakshmi': 'f_salma', 'f_bala': 'f_shangavi' };
const CLASS_II_B_ENTRIES = generateShiftedEntries(CLASS_II_A_ENTRIES, 1, 'class_ii_b', 'r_302', 'l_cc9', iiBFacultyMap);
const iiCFacultyMap: Record<string, string> = { 'f_latha': 'f_jaya', 'f_harini': 'f_new_os', 'f_thanga': 'f_new_daa', 'f_gayathri': 'f_shangavi', 'f_vignesh': 'f_vignesh', 'f_pramya': 'f_priyanka', 'f_dsathya': 'f_bala', 'f_rajalakshmi': 'f_salma', 'f_bala': 'f_takarthik' };
const CLASS_II_C_ENTRIES = generateShiftedEntries(CLASS_II_A_ENTRIES, 2, 'class_ii_c', 'r_311', 'l_cc11', iiCFacultyMap);

const II_AIML_ID = 'class_ii_aiml'; const II_R_AIML = 'r_201';
const CLASS_II_AIML_ENTRIES: ScheduleEntry[] = [
  { id: 'aiml_m0', day: 0, slotId: 0, subjectId: 'DL', facultyId: 'f_santhiya', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_m1', day: 0, slotId: 1, subjectId: 'DAA', facultyId: 'f_nalini', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_m2', day: 0, slotId: 2, subjectId: 'WT_LAB', facultyId: 'f_kanimozhi', roomId: 'l_cc11', classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_m3', day: 0, slotId: 3, subjectId: 'WT_LAB', facultyId: 'f_kanimozhi', roomId: 'l_cc11', classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_m4', day: 0, slotId: 4, subjectId: 'DMP', facultyId: 'f_ksathya', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_m5', day: 0, slotId: 5, subjectId: 'SPD', facultyId: 'f_pramya', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_m6', day: 0, slotId: 6, subjectId: 'MH', facultyId: 'f_mohanasundari', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_t0', day: 1, slotId: 0, subjectId: 'OS', facultyId: 'f_bkalaivani', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_t1', day: 1, slotId: 1, subjectId: 'DL', facultyId: 'f_santhiya', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_t2', day: 1, slotId: 2, subjectId: 'DBMS', facultyId: 'f_mohanasundari', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_t3', day: 1, slotId: 3, subjectId: 'WT', facultyId: 'f_kanimozhi', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_t4', day: 1, slotId: 4, subjectId: 'PST', facultyId: 'f_renuka', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_t5', day: 1, slotId: 5, subjectId: 'PST', facultyId: 'f_vanmathi', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_t6', day: 1, slotId: 6, subjectId: 'DAA', facultyId: 'f_nalini', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_w0', day: 2, slotId: 0, subjectId: 'PST', facultyId: 'f_renuka', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_w1', day: 2, slotId: 1, subjectId: 'PST', facultyId: 'f_vanmathi', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_w2', day: 2, slotId: 2, subjectId: 'OS', facultyId: 'f_bkalaivani', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_w3', day: 2, slotId: 3, subjectId: 'DBMS', facultyId: 'f_mohanasundari', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_w4', day: 2, slotId: 4, subjectId: 'DL', facultyId: 'f_santhiya', roomId: 'l_cc9', classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_w5', day: 2, slotId: 5, subjectId: 'DL', facultyId: 'f_santhiya', roomId: 'l_cc9', classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_w6', day: 2, slotId: 6, subjectId: 'DAA', facultyId: 'f_nalini', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_th0', day: 3, slotId: 0, subjectId: 'WT', facultyId: 'f_vanmathi', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_th1', day: 3, slotId: 1, subjectId: 'OS', facultyId: 'f_bkalaivani', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_th2', day: 3, slotId: 2, subjectId: 'DL', facultyId: 'f_santhiya', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_th3', day: 3, slotId: 3, subjectId: 'DAA', facultyId: 'f_nalini', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_th4', day: 3, slotId: 4, subjectId: 'DBMS_LAB', facultyId: 'f_bkalaivani', roomId: 'l_cc11', classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_th5', day: 3, slotId: 5, subjectId: 'DBMS_LAB', facultyId: 'f_bkalaivani', roomId: 'l_cc11', classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_f0', day: 4, slotId: 0, subjectId: 'DBMS', facultyId: 'f_mohanasundari', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_f1', day: 4, slotId: 1, subjectId: 'CSL_LAB', facultyId: 'f_salma', roomId: 'l_av', classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_f2', day: 4, slotId: 2, subjectId: 'CSL_LAB', facultyId: 'f_salma', roomId: 'l_av', classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_f3', day: 4, slotId: 3, subjectId: 'OS', facultyId: 'f_bkalaivani', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_f4', day: 4, slotId: 4, subjectId: 'DL', facultyId: 'f_santhiya', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_f5', day: 4, slotId: 5, subjectId: 'WT', facultyId: 'f_vanmathi', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_s0', day: 5, slotId: 0, subjectId: 'WT', facultyId: 'f_vanmathi', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_s1', day: 5, slotId: 1, subjectId: 'DAA', facultyId: 'f_nalini', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_s2', day: 5, slotId: 2, subjectId: 'DBMS', facultyId: 'f_mohanasundari', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_s3', day: 5, slotId: 3, subjectId: 'OS', facultyId: 'f_bkalaivani', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_s4', day: 5, slotId: 4, subjectId: 'DMP', facultyId: 'f_ksathya', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_s5', day: 5, slotId: 5, subjectId: 'MP', facultyId: 'f_abhila', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
  { id: 'aiml_s6', day: 5, slotId: 6, subjectId: 'MP', facultyId: 'f_abhila', roomId: II_R_AIML, classGroupId: II_AIML_ID, isLocked: true },
];

export const PRESET_ENTRIES: ScheduleEntry[] = [
  ...CLASS_A_ENTRIES, ...CLASS_B_ENTRIES, ...CLASS_C_ENTRIES, ...CLASS_AIML_A_ENTRIES, ...CLASS_AIML_B_ENTRIES,
  ...CLASS_II_A_ENTRIES, ...CLASS_II_B_ENTRIES, ...CLASS_II_C_ENTRIES, ...CLASS_II_AIML_ENTRIES
];