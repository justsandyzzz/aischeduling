import React from 'react';
import { ScheduleEntry, TimeSlot, ClassGroup, Subject, Faculty, Room } from '../types';
import { TIME_SLOTS, DAYS, TEACHING_SLOTS } from '../constants';
import { Lock, Edit2, AlertCircle, User, MapPin, GraduationCap, Zap } from 'lucide-react';

interface Props {
  entries: ScheduleEntry[];
  mode: 'student' | 'staff';
  targetId: string; // classGroupId or facultyId
  classGroups: ClassGroup[];
  subjects: Subject[];
  faculties: Faculty[];
  rooms: Room[];
  onEditSlot: (day: number, slotId: number, currentEntry?: ScheduleEntry) => void;
}

// Deterministic color palette generation
const colorStyles = [
  { bg: 'bg-red-50', border: 'border-red-500', text: 'text-red-900', subtext: 'text-red-700', hover: 'hover:bg-red-100', icon: 'text-red-400' },
  { bg: 'bg-orange-50', border: 'border-orange-500', text: 'text-orange-900', subtext: 'text-orange-700', hover: 'hover:bg-orange-100', icon: 'text-orange-400' },
  { bg: 'bg-amber-50', border: 'border-amber-500', text: 'text-amber-900', subtext: 'text-amber-700', hover: 'hover:bg-amber-100', icon: 'text-amber-400' },
  { bg: 'bg-yellow-50', border: 'border-yellow-500', text: 'text-yellow-900', subtext: 'text-yellow-700', hover: 'hover:bg-yellow-100', icon: 'text-yellow-400' },
  { bg: 'bg-lime-50', border: 'border-lime-500', text: 'text-lime-900', subtext: 'text-lime-700', hover: 'hover:bg-lime-100', icon: 'text-lime-400' },
  { bg: 'bg-green-50', border: 'border-green-500', text: 'text-green-900', subtext: 'text-green-700', hover: 'hover:bg-green-100', icon: 'text-green-400' },
  { bg: 'bg-emerald-50', border: 'border-emerald-500', text: 'text-emerald-900', subtext: 'text-emerald-700', hover: 'hover:bg-emerald-100', icon: 'text-emerald-400' },
  { bg: 'bg-teal-50', border: 'border-teal-500', text: 'text-teal-900', subtext: 'text-teal-700', hover: 'hover:bg-teal-100', icon: 'text-teal-400' },
  { bg: 'bg-cyan-50', border: 'border-cyan-500', text: 'text-cyan-900', subtext: 'text-cyan-700', hover: 'hover:bg-cyan-100', icon: 'text-cyan-400' },
  { bg: 'bg-sky-50', border: 'border-sky-500', text: 'text-sky-900', subtext: 'text-sky-700', hover: 'hover:bg-sky-100', icon: 'text-sky-400' },
  { bg: 'bg-blue-50', border: 'border-blue-500', text: 'text-blue-900', subtext: 'text-blue-700', hover: 'hover:bg-blue-100', icon: 'text-blue-400' },
  { bg: 'bg-indigo-50', border: 'border-indigo-500', text: 'text-indigo-900', subtext: 'text-indigo-700', hover: 'hover:bg-indigo-100', icon: 'text-indigo-400' },
  { bg: 'bg-violet-50', border: 'border-violet-500', text: 'text-violet-900', subtext: 'text-violet-700', hover: 'hover:bg-violet-100', icon: 'text-violet-400' },
  { bg: 'bg-purple-50', border: 'border-purple-500', text: 'text-purple-900', subtext: 'text-purple-700', hover: 'hover:bg-purple-100', icon: 'text-purple-400' },
  { bg: 'bg-fuchsia-50', border: 'border-fuchsia-500', text: 'text-fuchsia-900', subtext: 'text-fuchsia-700', hover: 'hover:bg-fuchsia-100', icon: 'text-fuchsia-400' },
  { bg: 'bg-pink-50', border: 'border-pink-500', text: 'text-pink-900', subtext: 'text-pink-700', hover: 'hover:bg-pink-100', icon: 'text-pink-400' },
  { bg: 'bg-rose-50', border: 'border-rose-500', text: 'text-rose-900', subtext: 'text-rose-700', hover: 'hover:bg-rose-100', icon: 'text-rose-400' },
];

const getSubjectStyle = (subjectId: string) => {
  if (!subjectId || subjectId === 'SELF_STUDY') {
    return { bg: 'bg-slate-100', border: 'border-slate-300', text: 'text-slate-700', subtext: 'text-slate-500', hover: 'hover:bg-slate-200', icon: 'text-slate-400' };
  }
  let hash = 0;
  for (let i = 0; i < subjectId.length; i++) {
    hash = subjectId.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % colorStyles.length;
  return colorStyles[index];
};

const TimetableGrid: React.FC<Props> = ({
  entries, mode, targetId, classGroups, subjects, faculties, rooms, onEditSlot
}) => {

  const getEntry = (day: number, slotId: number) => {
    if (mode === 'student') {
      return entries.find(e => e.day === day && e.slotId === slotId && e.classGroupId === targetId);
    } else {
      return entries.find(e => e.day === day && e.slotId === slotId && e.facultyId === targetId);
    }
  };

  // Check for pedagogical issues for a specific entry
  const getEntryWarnings = (entry: ScheduleEntry) => {
    // Only analyze impact on students (even in staff view, knowing if a class is overloaded is useful)
    if (!entry) return [];

    const warnings: string[] = [];
    const subject = subjects.find(s => s.id === entry.subjectId);

    // Skip analysis for breaks, self study, or invalid subjects
    if (!subject || entry.subjectId === 'SELF_STUDY') return [];

    // Filter all entries for this specific class group on this specific day
    const classDayEntries = entries.filter(e =>
      e.day === entry.day &&
      e.classGroupId === entry.classGroupId
    );

    // --- 1. Fragmentation Check ---
    const subjectEntries = classDayEntries.filter(e => e.subjectId === entry.subjectId);
    if (subjectEntries.length > 1) {
      const slots = subjectEntries.map(e => e.slotId).sort((a, b) => a - b);
      let isContinuous = true;
      for (let i = 0; i < slots.length - 1; i++) {
        if (slots[i + 1] !== slots[i] + 1) isContinuous = false;
      }
      if (!isContinuous) {
        warnings.push("Fragmented Learning: Subject split with gaps.");
      }
    }

    // --- 2. Single Subject Overload ---
    if (subject.type === 'Theory' && subjectEntries.length > 2) {
      warnings.push(`Cognitive Overload: >2 hours of ${subject.name}.`);
    }

    // --- 3. Consecutive Theory Check ---
    const slotTypeMap = new Map<number, string>();
    classDayEntries.forEach(e => {
      const s = subjects.find(sub => sub.id === e.subjectId);
      if (s) slotTypeMap.set(e.slotId, s.type);
    });

    if (subject.type === 'Theory') {
      let streak = 0;
      // Count consecutive theory slots including this one
      // Scan full day to find the block this entry belongs to
      let currentBlock = 0;
      const maxSlot = Math.max(...TEACHING_SLOTS.map(t => t.id));
      for (let i = 0; i <= maxSlot; i++) {
        if (slotTypeMap.get(i) === 'Theory') {
          currentBlock++;
        } else {
          // If we just finished a block and our entry was in it
          if (entry.slotId < i && entry.slotId >= i - currentBlock) {
            streak = currentBlock;
            break;
          }
          currentBlock = 0;
        }
      }
      // Edge case check if block ends at end of day
      if (streak === 0 && currentBlock > 0 && entry.slotId >= (maxSlot + 1) - currentBlock) {
        streak = currentBlock;
      }

      if (streak > 3) {
        warnings.push("Theory Fatigue: >3 consecutive theory hours.");
      }

      // Late Theory
      if (entry.slotId >= 6) {
        warnings.push("Late Theory: Retention may be lower.");
      }
    }

    // --- 4. Lab Intensity ---
    if (subject.type === 'Lab') {
      const totalLabHours = classDayEntries.filter(e => {
        const s = subjects.find(sub => sub.id === e.subjectId);
        return s?.type === 'Lab';
      }).length;

      if (totalLabHours > 4) {
        warnings.push("Lab Overload: >4 hours of labs today.");
      }

      const distinctLabs = new Set(classDayEntries.filter(e => {
        const s = subjects.find(sub => sub.id === e.subjectId);
        return s?.type === 'Lab';
      }).map(e => e.subjectId));

      if (distinctLabs.size > 1) {
        warnings.push("Context Switch: Multiple different labs.");
      }
    }

    // --- 5. Fatigue Risk (Long Block) ---
    const occupiedSlots = new Set(classDayEntries.map(e => e.slotId));
    let blockStart = entry.slotId;
    while (occupiedSlots.has(blockStart - 1)) blockStart--;
    let blockEnd = entry.slotId;
    while (occupiedSlots.has(blockEnd + 1)) blockEnd++;

    if ((blockEnd - blockStart + 1) > 4) {
      // Check if block spans lunch (slot 3 and 4)
      const spansLunch = (blockStart <= 3 && blockEnd >= 4);
      if (!spansLunch) {
        warnings.push("Fatigue Risk: Long block without lunch.");
      }
    }

    // --- 6. Room Capacity Check ---
    const classGroup = classGroups.find(c => c.id === entry.classGroupId);
    const room = rooms.find(r => r.id === entry.roomId);
    if (classGroup && room && classGroup.studentCount > room.capacity) {
      warnings.push(`Overcrowded: Class size (${classGroup.studentCount}) > Room cap (${room.capacity}).`);
    }

    return [...new Set(warnings)]; // Unique warnings
  };

  const getSubjectName = (id: string) => {
    if (id === 'SELF_STUDY') return 'Self Study';
    return subjects.find(s => s.id === id)?.name || 'Unknown';
  };

  const getFacultyName = (id: string) => {
    if (id === 'TBA') return 'TBA';
    return faculties.find(f => f.id === id)?.name || 'TBA';
  };

  const getClassName = (id: string) => {
    return classGroups.find(c => c.id === id)?.name || 'Unknown Class';
  }

  const getRoomName = (id: string) => rooms.find(r => r.id === id)?.name || 'TBA';

  const isEditable = mode === 'student';
  const isStaff = mode === 'staff';

  return (
    <div className="overflow-x-auto rounded-lg shadow border border-gray-200 bg-white">
      <div className="min-w-[1000px]">
        {/* Header Row */}
        <div className="grid grid-cols-[100px_repeat(7,1fr)] bg-slate-800 text-white text-sm font-semibold sticky top-0 z-10">
          <div className="p-3 border-r border-slate-700 flex items-center justify-center">Day / Time</div>
          {TIME_SLOTS.map((slot) => {
            if (slot.isBreak) return null;
            return (
              <div key={slot.id} className="p-2 border-r border-slate-700 text-center flex flex-col justify-center h-16">
                <span>{slot.startTime} - {slot.endTime}</span>
              </div>
            )
          })}
        </div>

        {/* Body Rows */}
        {DAYS.map((dayName, dayIndex) => (
          <div key={dayName} className="grid grid-cols-[100px_repeat(7,1fr)] border-b border-gray-200 hover:bg-slate-50 transition-colors">
            {/* Day Label */}
            <div className="p-3 border-r border-gray-200 font-bold text-slate-700 flex items-center justify-center bg-gray-50">
              {dayName}
            </div>

            {/* Slots */}
            {TIME_SLOTS.filter(s => !s.isBreak).map((slot) => {
              const entry = getEntry(dayIndex, slot.id);
              const style = entry ? getSubjectStyle(entry.subjectId) : null;
              const warnings = entry ? getEntryWarnings(entry) : [];

              return (
                <div
                  key={slot.id}
                  onClick={() => isEditable ? onEditSlot(dayIndex, slot.id, entry) : null}
                  className={`
                    relative p-2 border-r border-gray-200 min-h-[100px] flex flex-col justify-between cursor-pointer group transition-all
                    ${entry
                      ? `${style?.bg} ${style?.hover} border-l-[4px] ${style?.border}`
                      : 'bg-white hover:bg-yellow-50'}
                  `}
                >
                  {entry ? (
                    <>
                      {/* Warning Indicator */}
                      {warnings.length > 0 && (
                        <div className="absolute top-1 right-1 z-20 group/warn">
                          <Zap size={14} className="text-red-500 fill-red-500 animate-pulse" />
                          <div className="hidden group-hover/warn:block absolute right-0 top-4 w-48 bg-slate-800 text-white text-xs p-2 rounded shadow-xl z-30">
                            <div className="font-bold text-red-300 mb-1 border-b border-white/20 pb-1">Learning Impact Warning</div>
                            <ul className="list-disc pl-3 space-y-1">
                              {warnings.map((w, i) => <li key={i}>{w}</li>)}
                            </ul>
                          </div>
                        </div>
                      )}

                      <div className="flex justify-between items-start gap-1 pr-4">
                        <span className={`text-xs font-bold leading-tight line-clamp-2 ${style?.text}`}>
                          {getSubjectName(entry.subjectId)}
                        </span>
                        {entry.isLocked && <Lock className={`w-3 h-3 flex-shrink-0 ${style?.subtext} opacity-50`} />}
                      </div>

                      <div className="mt-2 space-y-1.5">
                        {isStaff ? (
                          <>
                            {/* Staff View: Highlight Class Group */}
                            <div className={`flex items-center gap-1.5 text-xs font-semibold px-2 py-1 rounded w-fit max-w-full bg-white/50 border border-white/20 shadow-sm ${style?.subtext}`} title="Class Group">
                              <GraduationCap size={12} className="flex-shrink-0" />
                              <span className="truncate">{getClassName(entry.classGroupId)}</span>
                            </div>
                            <div className={`flex items-center gap-1.5 text-xs ${style?.subtext}`} title="Room">
                              <MapPin size={12} className={`flex-shrink-0 ${style?.icon}`} />
                              <span className="truncate">{getRoomName(entry.roomId)}</span>
                            </div>
                          </>
                        ) : (
                          <>
                            {/* Student View */}
                            <div className={`flex items-center gap-1.5 text-xs ${style?.subtext}`} title="Faculty">
                              <User size={12} className={`flex-shrink-0 ${style?.icon}`} />
                              <span className="truncate">{getFacultyName(entry.facultyId)}</span>
                            </div>
                            <div className={`flex items-center gap-1.5 text-xs ${style?.subtext}`} title="Room">
                              <MapPin size={12} className={`flex-shrink-0 ${style?.icon}`} />
                              <span className="truncate">{getRoomName(entry.roomId)}</span>
                            </div>
                          </>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="h-full flex items-center justify-center">
                      <span className="text-xs text-red-300 font-medium flex flex-col items-center">
                        {mode === 'student' ? (
                          <><AlertCircle className="w-4 h-4 mb-1 opacity-50" /> Empty</>
                        ) : (
                          <span className="text-slate-300">Free</span>
                        )}
                      </span>
                    </div>
                  )}

                  {/* Edit Overlay */}
                  {isEditable && (
                    <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                      <div className="bg-white p-1 rounded-full shadow">
                        <Edit2 className="w-4 h-4 text-slate-700" />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

export default TimetableGrid;