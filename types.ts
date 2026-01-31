export enum RoomType {
  CLASSROOM = 'Classroom',
  LAB = 'Lab'
}

export enum SubjectType {
  THEORY = 'Theory',
  LAB = 'Lab'
}

export interface TimeSlot {
  id: number;
  startTime: string;
  endTime: string;
  isBreak: boolean;
  label?: string;
}

export interface Faculty {
  id: string;
  name: string;
  subjectsHandled: string[]; // Subject IDs
  unavailableSlots: { day: number; slotId: number }[];
  maxHoursPerDay: number;
  maxHoursPerWeek: number;
  year: string; // e.g., "II", "III"
  expertise?: string[]; // Areas of expertise
}

export interface Subject {
  id: string;
  name: string;
  credits: number; // Hours per week
  type: SubjectType;
  continuousSessions: number; // 1 for theory, 2 or 3 for labs
  year: string; // e.g., "II", "III"
  tags?: string[]; // Topic tags for matching expertise
}

export interface Room {
  id: string;
  name: string;
  type: RoomType;
  capacity: number;
}

export interface ClassGroup {
  id: string;
  name: string;
  studentCount: number;
  subjectRequirements: string[]; // Subject IDs needed
}

// The core data structure for a scheduled session
export interface ScheduleEntry {
  id: string;
  day: number; // 0 = Mon, 4 = Fri
  slotId: number;
  subjectId: string;
  facultyId: string;
  roomId: string;
  classGroupId: string;
  isLocked: boolean; // If true, algorithms won't move this
}

export interface TimetableState {
  faculties: Faculty[];
  subjects: Subject[];
  rooms: Room[];
  classGroups: ClassGroup[];
  entries: ScheduleEntry[];
}
