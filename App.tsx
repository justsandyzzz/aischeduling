import React, { useState, useEffect, useMemo } from 'react';
import {
    Users, BookOpen, Calendar, Settings, Download, Plus, Trash2,
    Layout, Save, RefreshCw, AlertTriangle, CheckCircle, BrainCircuit, XCircle,
    BarChart3, FileSpreadsheet, GraduationCap, Database, Edit, Edit2,
    Clock, Check, Search, X, Filter
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import TimetableGrid from './components/TimetableGrid';
import Dashboard from './components/Dashboard';
import { generateSchedule, SchedulerResult } from './services/scheduler';
import {
    Faculty, Subject, Room, ClassGroup, ScheduleEntry,
    TimetableState, SubjectType, RoomType
} from './types';
import {
    INITIAL_FACULTY, INITIAL_SUBJECTS, INITIAL_ROOMS,
    INITIAL_CLASSES, TEACHING_SLOTS, DAYS, PRESET_ENTRIES, DATA_VERSION
} from './constants';

// --- Mini Timeline Component ---
const MiniDayTimeline: React.FC<{
    day: number;
    targetSlotId: number;
    resourceId: string;
    resourceType: 'faculty' | 'room';
    entries: ScheduleEntry[];
    unavailableSlots?: { day: number; slotId: number }[];
}> = ({ day, targetSlotId, resourceId, resourceType, entries, unavailableSlots = [] }) => {

    return (
        <div className="flex items-center gap-1 mt-1">
            {TEACHING_SLOTS.map(slot => {
                // Determine status
                let status = 'free'; // free, busy, unavail
                const isTarget = slot.id === targetSlotId;

                // Check Busy
                const busyEntry = entries.find(e =>
                    e.day === day &&
                    e.slotId === slot.id &&
                    (resourceType === 'faculty' ? e.facultyId === resourceId : e.roomId === resourceId)
                );

                // Check Unavail (Faculty only)
                const isUnavail = unavailableSlots.some(u => u.day === day && u.slotId === slot.id);

                let bgColor = 'bg-slate-100';
                let borderColor = 'border-slate-200';

                if (isUnavail) {
                    bgColor = 'bg-slate-300';
                    borderColor = 'border-slate-400';
                } else if (busyEntry) {
                    bgColor = 'bg-red-400';
                    borderColor = 'border-red-500';
                } else {
                    bgColor = 'bg-emerald-100';
                    borderColor = 'border-emerald-200';
                }

                return (
                    <div
                        key={slot.id}
                        className={`
                            h-3 w-6 rounded-sm border ${borderColor} ${bgColor} 
                            ${isTarget ? 'ring-2 ring-indigo-600 ring-offset-1 z-10' : ''}
                            relative group
                        `}
                        title={`${slot.startTime} - ${slot.endTime}: ${busyEntry ? 'Busy' : isUnavail ? 'Unavailable' : 'Free'}`}
                    >
                        {/* Tooltip for context */}
                        {isTarget && (
                            <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 translate-y-full w-1 h-1 bg-indigo-600 rounded-full"></div>
                        )}
                    </div>
                );
            })}
        </div>
    );
};


const App: React.FC = () => {
    // --- State ---
    const [activeTab, setActiveTab] = useState<'manage' | 'timetable' | 'dashboard'>('timetable');
    const [manageSection, setManageSection] = useState<'faculty' | 'subjects' | 'rooms' | 'classes'>('faculty');

    // Data State
    const [data, setData] = useState<TimetableState & { version?: string }>(() => {
        const saved = localStorage.getItem('optiScheduleData');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                // Check Data Version to force updates when structure/presets change
                if (parsed.version === DATA_VERSION) {
                    return parsed;
                } else {
                    console.log("Data version mismatch. Resetting to defaults.");
                }
            } catch (e) {
                console.error("Failed to parse saved data", e);
            }
        }
        // Load Preset Data if no local storage or version mismatch
        return {
            faculties: INITIAL_FACULTY,
            subjects: INITIAL_SUBJECTS,
            rooms: INITIAL_ROOMS,
            classGroups: INITIAL_CLASSES,
            entries: PRESET_ENTRIES,
            version: DATA_VERSION
        };
    });

    // View State with Persistence
    const [viewMode, setViewMode] = useState<'student' | 'staff'>(() => {
        try {
            const saved = JSON.parse(localStorage.getItem('optiSchedulePrefs') || '{}');
            return saved.viewMode || 'student';
        } catch { return 'student'; }
    });

    const [selectedClassId, setSelectedClassId] = useState<string>(() => {
        try {
            const saved = JSON.parse(localStorage.getItem('optiSchedulePrefs') || '{}');
            return saved.selectedClassId || '';
        } catch { return ''; }
    });

    const [selectedFacultyId, setSelectedFacultyId] = useState<string>(() => {
        try {
            const saved = JSON.parse(localStorage.getItem('optiSchedulePrefs') || '{}');
            return saved.selectedFacultyId || '';
        } catch { return ''; }
    });

    // Filter State for Staff View
    const [facultySubjectFilter, setFacultySubjectFilter] = useState<string>('ALL');
    const [facultyYearFilter, setFacultyYearFilter] = useState<'ALL' | 'II' | 'III'>('ALL');

    // Save Preferences Effect
    useEffect(() => {
        localStorage.setItem('optiSchedulePrefs', JSON.stringify({
            viewMode,
            selectedClassId,
            selectedFacultyId
        }));
    }, [viewMode, selectedClassId, selectedFacultyId]);

    // Derived Faculty List based on Filters
    const filteredFacultyList = useMemo(() => {
        let list = data.faculties;

        // 1. Filter by Year
        if (facultyYearFilter !== 'ALL') {
            list = list.filter(f => {
                // Check if faculty handles subjects for the selected year
                // We determine year by looking at the classes that require these subjects
                return f.subjectsHandled.some(subId => {
                    return data.classGroups.some(cg =>
                        cg.subjectRequirements.includes(subId) &&
                        cg.name.startsWith(facultyYearFilter + ' ') // e.g. "II " or "III "
                    );
                });
            });
        }

        // 2. Filter by Subject Expertise
        if (facultySubjectFilter !== 'ALL') {
            list = list.filter(f => f.subjectsHandled.includes(facultySubjectFilter));
        }

        return list;
    }, [data.faculties, data.classGroups, facultyYearFilter, facultySubjectFilter]);

    // Ensure we have a valid selection on load or data change
    useEffect(() => {
        const classExists = data.classGroups.some(c => c.id === selectedClassId);
        if ((!selectedClassId || !classExists) && data.classGroups.length > 0) {
            setSelectedClassId(data.classGroups[0].id);
        }

        // Check against filtered list if in staff mode
        const listToCheck = viewMode === 'staff' ? filteredFacultyList : data.faculties;

        const facultyExists = listToCheck.some(f => f.id === selectedFacultyId);
        if ((!selectedFacultyId || !facultyExists) && listToCheck.length > 0) {
            setSelectedFacultyId(listToCheck[0].id);
        }
    }, [data.classGroups, data.faculties, selectedClassId, selectedFacultyId, filteredFacultyList, viewMode]);

    const [generating, setGenerating] = useState(false);
    const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error', text: string, details?: any[] } | null>(null);

    // Modals
    const [editSlotModal, setEditSlotModal] = useState<{ isOpen: boolean; day: number; slotId: number; entry?: ScheduleEntry; } | null>(null);

    // Edit Slot Internal State
    const [editSubjectId, setEditSubjectId] = useState('');
    const [editFacultyId, setEditFacultyId] = useState('');
    const [editRoomId, setEditRoomId] = useState('');
    const [resourceSearch, setResourceSearch] = useState('');

    // Sync internal state when modal opens
    useEffect(() => {
        if (editSlotModal) {
            setEditSubjectId(editSlotModal.entry?.subjectId || '');
            setEditFacultyId(editSlotModal.entry?.facultyId || '');
            setEditRoomId(editSlotModal.entry?.roomId || '');
            setResourceSearch('');
        }
    }, [editSlotModal]);

    const [errorDetailsModal, setErrorDetailsModal] = useState(false);
    const [resourceModal, setResourceModal] = useState<{ isOpen: boolean; type: 'faculty' | 'subjects' | 'rooms' | 'classes'; mode: 'add' | 'edit'; data?: any } | null>(null);

    // Persistence Effect
    useEffect(() => {
        localStorage.setItem('optiScheduleData', JSON.stringify(data));
    }, [data]);

    // --- Helpers ---
    const getCurrentClassGroup = () => data.classGroups.find(c => c.id === selectedClassId) || data.classGroups[0];
    const getCurrentFaculty = () => data.faculties.find(f => f.id === selectedFacultyId) || { name: 'Unknown', id: '' } as Faculty;

    // --- Handlers ---

    const handleResetData = () => {
        if (window.confirm("Are you sure? This will reset all data to default and clear the schedule.")) {
            const defaultState = {
                faculties: INITIAL_FACULTY,
                subjects: INITIAL_SUBJECTS,
                rooms: INITIAL_ROOMS,
                classGroups: INITIAL_CLASSES,
                entries: PRESET_ENTRIES,
                version: DATA_VERSION
            };
            setData(defaultState);
            localStorage.removeItem('optiScheduleData');
            setStatusMessage({ type: 'success', text: "System reset to defaults." });
        }
    };

    const handleGenerate = () => {
        setGenerating(true);
        setStatusMessage(null);
        setTimeout(() => {
            // Clear all auto-generated entries (keep locks)
            const lockedEntries = data.entries.filter(e => e.isLocked);

            // Run the scheduler
            const result = generateSchedule(data.faculties, data.subjects, data.rooms, data.classGroups, lockedEntries);

            setData(prev => ({ ...prev, entries: result.entries }));

            if (result.success) {
                setStatusMessage({ type: 'success', text: "Optimization Complete: Valid schedule generated for all classes." });
            } else {
                // Categorize errors for better summary
                let overloads = 0;
                let rooms = 0;
                let others = 0;
                result.unscheduled.forEach(u => {
                    if (u.reason.toLowerCase().includes('overload')) overloads++;
                    else if (u.reason.toLowerCase().includes('room')) rooms++;
                    else others++;
                });

                const summaryParts = [];
                if (overloads) summaryParts.push(`${overloads} Overload${overloads > 1 ? 's' : ''}`);
                if (rooms) summaryParts.push(`${rooms} Room Issue${rooms > 1 ? 's' : ''}`);
                if (others) summaryParts.push(`${others} Other Conflict${others > 1 ? 's' : ''}`);

                const summaryText = summaryParts.length > 0
                    ? `Optimization Failed: ${summaryParts.join(', ')} detected.`
                    : `Optimization Failed: ${result.unscheduled.length} conflicts found.`;

                setStatusMessage({
                    type: 'error',
                    text: summaryText,
                    details: result.unscheduled
                });
            }
            setGenerating(false);
        }, 100);
    };

    const handleSaveResource = (type: string, formData: any) => {
        setData(prev => {
            let newState = { ...prev };
            if (type === 'faculty') {
                const newFac = { ...formData, unavailableSlots: formData.unavailableSlots || [] };
                if (resourceModal?.mode === 'add') newState.faculties = [...prev.faculties, { ...newFac, id: `f${Date.now()}` }];
                else newState.faculties = prev.faculties.map(f => f.id === formData.id ? newFac : f);
            } else if (type === 'subjects') {
                if (resourceModal?.mode === 'add') newState.subjects = [...prev.subjects, { ...formData, id: `sub${Date.now()}` }];
                else newState.subjects = prev.subjects.map(s => s.id === formData.id ? formData : s);
            } else if (type === 'rooms') {
                if (resourceModal?.mode === 'add') newState.rooms = [...prev.rooms, { ...formData, id: `r${Date.now()}` }];
                else newState.rooms = prev.rooms.map(r => r.id === formData.id ? formData : r);
            } else if (type === 'classes') {
                if (resourceModal?.mode === 'add') newState.classGroups = [...prev.classGroups, { ...formData, id: `cls${Date.now()}` }];
                else newState.classGroups = prev.classGroups.map(c => c.id === formData.id ? formData : c);
            }
            return newState;
        });
        setStatusMessage({ type: 'success', text: "Resource saved successfully." });
        setResourceModal(null);
    };

    const handleDeleteResource = (type: string, id: string) => {
        if (!window.confirm("Delete this item? This may invalidate existing schedules.")) return;
        setData(prev => {
            const newState = { ...prev };
            // Remove item
            switch (type) {
                case 'faculty':
                    newState.faculties = prev.faculties.filter(f => f.id !== id);
                    break;
                case 'subjects':
                    newState.subjects = prev.subjects.filter(s => s.id !== id);
                    break;
                case 'rooms':
                    newState.rooms = prev.rooms.filter(r => r.id !== id);
                    break;
                case 'classes':
                    newState.classGroups = prev.classGroups.filter(c => c.id !== id);
                    break;
            }

            // Clean up entries related to deleted items
            newState.entries = prev.entries.filter(e => {
                if (type === 'faculty' && e.facultyId === id) return false;
                if (type === 'subjects' && e.subjectId === id) return false;
                if (type === 'rooms' && e.roomId === id) return false;
                if (type === 'classes' && e.classGroupId === id) return false;
                return true;
            });

            return newState;
        });
        setStatusMessage({ type: 'success', text: "Item deleted." });
    };

    const handleManualEdit = () => {
        if (!editSlotModal) return;
        const newEntry: ScheduleEntry = {
            id: editSlotModal.entry?.id || Math.random().toString(36).substr(2, 9),
            day: editSlotModal.day,
            slotId: editSlotModal.slotId,
            subjectId: editSubjectId,
            facultyId: editFacultyId,
            roomId: editRoomId,
            classGroupId: selectedClassId,
            isLocked: true
        };
        const filtered = data.entries.filter(e => !(e.day === editSlotModal.day && e.slotId === editSlotModal.slotId && e.classGroupId === selectedClassId));
        setData(prev => ({ ...prev, entries: [...filtered, newEntry] }));
        setEditSlotModal(null);
    };

    const handleExportPDF = () => {
        const doc = new jsPDF('l', 'mm', 'a4');

        let title = '';
        let subTitle = '';
        let entriesToExport: ScheduleEntry[] = [];

        if (viewMode === 'student') {
            const group = getCurrentClassGroup();
            title = `Timetable: ${group.name}`;
            subTitle = 'Student Schedule';
            entriesToExport = data.entries.filter(e => e.classGroupId === selectedClassId);
        } else {
            const fac = getCurrentFaculty();
            title = `Timetable: ${fac.name}`;
            subTitle = 'Faculty Schedule';
            entriesToExport = data.entries.filter(e => e.facultyId === selectedFacultyId);
        }

        // Header
        doc.setFontSize(18);
        doc.setTextColor(40, 40, 40);
        doc.text(title, 14, 15);
        doc.setFontSize(11);
        doc.setTextColor(100, 100, 100);
        doc.text(subTitle, 14, 22);

        const headers = ['Day', ...TEACHING_SLOTS.map(s => `${s.startTime}\n${s.endTime}`)];
        const tableData = DAYS.map((day, dayIndex) => {
            const row = [day];
            TEACHING_SLOTS.forEach(slot => {
                const entry = entriesToExport.find(e => e.day === dayIndex && e.slotId === slot.id);
                if (entry) {
                    const subj = data.subjects.find(s => s.id === entry.subjectId)?.name || (entry.subjectId === 'SELF_STUDY' ? 'Self Study' : 'Unknown');

                    // For student view, show Faculty + Room
                    // For faculty view, show Class + Room
                    const detail = viewMode === 'student'
                        ? (data.faculties.find(f => f.id === entry.facultyId)?.name || 'TBA')
                        : (data.classGroups.find(c => c.id === entry.classGroupId)?.name || 'Unknown');

                    const room = data.rooms.find(r => r.id === entry.roomId)?.name || 'TBA';

                    // Combining into one cell string
                    row.push(`${subj}\n(${detail})\n[${room}]`);
                } else {
                    row.push('-');
                }
            });
            return row;
        });

        autoTable(doc, {
            head: [headers],
            body: tableData,
            startY: 30,
            theme: 'grid',
            styles: {
                fontSize: 8,
                cellPadding: 3,
                valign: 'middle',
                halign: 'center',
                lineWidth: 0.1,
                lineColor: [200, 200, 200]
            },
            headStyles: {
                fillColor: [63, 81, 181],
                textColor: 255,
                fontStyle: 'bold',
                halign: 'center'
            },
            alternateRowStyles: {
                fillColor: [245, 247, 250]
            },
            columnStyles: {
                0: { fontStyle: 'bold', cellWidth: 20, fillColor: [240, 240, 240] } // Day column
            }
        });

        doc.save(`${title.replace(/[: ]/g, '_')}.pdf`);
    };

    const handleExportXLSX = () => {
        let title = '';
        let entriesToExport: ScheduleEntry[] = [];

        if (viewMode === 'student') {
            const group = getCurrentClassGroup();
            title = `Timetable_${group.name}`;
            entriesToExport = data.entries.filter(e => e.classGroupId === selectedClassId);
        } else {
            const fac = getCurrentFaculty();
            title = `Timetable_${fac.name}`;
            entriesToExport = data.entries.filter(e => e.facultyId === selectedFacultyId);
        }

        const headers = ['Day', ...TEACHING_SLOTS.map(s => `${s.startTime}-${s.endTime}`)];
        const rows = DAYS.map((day, dayIndex) => {
            const row: any = { Day: day };
            TEACHING_SLOTS.forEach(slot => {
                const entry = entriesToExport.find(e => e.day === dayIndex && e.slotId === slot.id);
                const key = `${slot.startTime}-${slot.endTime}`;
                if (entry) {
                    const subj = data.subjects.find(s => s.id === entry.subjectId)?.name || (entry.subjectId === 'SELF_STUDY' ? 'Self Study' : 'Unknown');
                    const room = data.rooms.find(r => r.id === entry.roomId)?.name || 'TBA';

                    const detail = viewMode === 'student'
                        ? (data.faculties.find(f => f.id === entry.facultyId)?.name || 'TBA')
                        : (data.classGroups.find(c => c.id === entry.classGroupId)?.name || 'Unknown');

                    row[key] = `${subj} \n ${detail} \n ${room}`;
                } else {
                    row[key] = '';
                }
            });
            return row;
        });

        const worksheet = XLSX.utils.json_to_sheet(rows);

        // Adjust column widths
        const wscols = [{ wch: 10 }];
        TEACHING_SLOTS.forEach(() => wscols.push({ wch: 30 }));
        worksheet['!cols'] = wscols;

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Timetable");
        XLSX.writeFile(workbook, `${title.replace(/ /g, '_')}.xlsx`);
    };

    const renderResourceModal = () => {
        if (!resourceModal) return null;
        const { type, mode, data: editData } = resourceModal;

        const handleSubmit = (e: React.FormEvent) => {
            e.preventDefault();
            const formData = new FormData(e.target as HTMLFormElement);
            const obj: any = {};
            formData.forEach((value, key) => obj[key] = value);

            if (type === 'faculty') {
                // Handle subjects multiselect manually or split string
                obj.subjectsHandled = obj.subjectsHandled.split(',').map((s: string) => s.trim()).filter((s: string) => s.length > 0);
                obj.unavailableSlots = editData?.unavailableSlots || [];
                if (mode === 'edit') obj.id = editData.id;
            } else if (type === 'classes') {
                obj.subjectRequirements = obj.subjectRequirements.split(',').map((s: string) => s.trim()).filter((s: string) => s.length > 0);
                if (mode === 'edit') obj.id = editData.id;
            } else {
                if (mode === 'edit') obj.id = editData.id;
            }

            // Convert numbers
            if (obj.credits) obj.credits = Number(obj.credits);
            if (obj.continuousSessions) obj.continuousSessions = Number(obj.continuousSessions);
            if (obj.capacity) obj.capacity = Number(obj.capacity);
            if (obj.studentCount) obj.studentCount = Number(obj.studentCount);
            if (obj.maxHoursPerDay) obj.maxHoursPerDay = Number(obj.maxHoursPerDay);
            if (obj.maxHoursPerWeek) obj.maxHoursPerWeek = Number(obj.maxHoursPerWeek);

            handleSaveResource(type, obj);
        };

        return (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center backdrop-blur-sm">
                <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-2xl p-6 w-[500px] animate-in zoom-in-95 duration-200">
                    <h3 className="text-lg font-bold text-slate-800 mb-4 capitalize">{mode} {type}</h3>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 mb-1">Name</label>
                            <input name="name" defaultValue={editData?.name} required className="w-full p-2 border rounded" placeholder={`Enter ${type} name`} />
                        </div>

                        {type === 'faculty' && (
                            <>
                                <div className="grid grid-cols-2 gap-4">
                                    <div><label className="block text-xs font-bold text-slate-500">Max Hrs/Day</label><input type="number" name="maxHoursPerDay" defaultValue={editData?.maxHoursPerDay || 4} className="w-full p-2 border rounded" /></div>
                                    <div><label className="block text-xs font-bold text-slate-500">Max Hrs/Week</label><input type="number" name="maxHoursPerWeek" defaultValue={editData?.maxHoursPerWeek || 20} className="w-full p-2 border rounded" /></div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500">Subjects (IDs comma separated)</label>
                                    <input name="subjectsHandled" defaultValue={editData?.subjectsHandled?.join(', ')} className="w-full p-2 border rounded" placeholder="TL, DMBI, PW..." />
                                    <p className="text-[10px] text-slate-400 mt-1">Available IDs: {data.subjects.map(s => s.id).join(', ')}</p>
                                </div>
                            </>
                        )}

                        {type === 'subjects' && (
                            <>
                                <div className="grid grid-cols-2 gap-4">
                                    <div><label className="block text-xs font-bold text-slate-500">Credits</label><input type="number" name="credits" defaultValue={editData?.credits || 3} className="w-full p-2 border rounded" /></div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-500">Type</label>
                                        <select name="type" defaultValue={editData?.type || 'Theory'} className="w-full p-2 border rounded">
                                            <option value="Theory">Theory</option>
                                            <option value="Lab">Lab</option>
                                        </select>
                                    </div>
                                </div>
                                <div><label className="block text-xs font-bold text-slate-500">Continuous Sessions</label><input type="number" name="continuousSessions" defaultValue={editData?.continuousSessions || 1} className="w-full p-2 border rounded" /></div>
                            </>
                        )}

                        {type === 'rooms' && (
                            <div className="grid grid-cols-2 gap-4">
                                <div><label className="block text-xs font-bold text-slate-500">Capacity</label><input type="number" name="capacity" defaultValue={editData?.capacity || 60} className="w-full p-2 border rounded" /></div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500">Type</label>
                                    <select name="type" defaultValue={editData?.type || 'Classroom'} className="w-full p-2 border rounded">
                                        <option value="Classroom">Classroom</option>
                                        <option value="Lab">Lab</option>
                                    </select>
                                </div>
                            </div>
                        )}

                        {type === 'classes' && (
                            <>
                                <div><label className="block text-xs font-bold text-slate-500">Student Count</label><input type="number" name="studentCount" defaultValue={editData?.studentCount || 60} className="w-full p-2 border rounded" /></div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500">Subjects Required (IDs comma separated)</label>
                                    <input name="subjectRequirements" defaultValue={editData?.subjectRequirements?.join(', ')} className="w-full p-2 border rounded" placeholder="TL, DMBI..." />
                                    <p className="text-[10px] text-slate-400 mt-1">Available IDs: {data.subjects.map(s => s.id).join(', ')}</p>
                                </div>
                            </>
                        )}

                    </div>
                    <div className="flex justify-end gap-2 mt-6">
                        <button type="button" onClick={() => setResourceModal(null)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">Save</button>
                    </div>
                </form>
            </div>
        );
    };

    const renderDashboard = () => {
        return <Dashboard data={data} />;
    };

    const renderManageView = () => {
        // Helper to get columns for the table
        const getColumns = () => {
            switch (manageSection) {
                case 'faculty': return [
                    { label: 'Name', key: 'name' },
                    { label: 'Max Hrs/Week', key: 'maxHoursPerWeek' },
                    { label: 'Subjects', render: (d: Faculty) => d.subjectsHandled.join(', ') }
                ];
                case 'subjects': return [
                    { label: 'Name', key: 'name' },
                    { label: 'Type', key: 'type' },
                    { label: 'Credits', key: 'credits' }
                ];
                case 'rooms': return [
                    { label: 'Name', key: 'name' },
                    { label: 'Type', key: 'type' },
                    { label: 'Capacity', key: 'capacity' }
                ];
                case 'classes': return [
                    { label: 'Name', key: 'name' },
                    { label: 'Students', key: 'studentCount' },
                    { label: 'Req. Subjects', render: (d: ClassGroup) => d.subjectRequirements.length }
                ];
                default: return [];
            }
        };

        const items =
            manageSection === 'faculty' ? data.faculties :
                manageSection === 'subjects' ? data.subjects :
                    manageSection === 'rooms' ? data.rooms :
                        data.classGroups;

        const columns = getColumns();

        return (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                    <div>
                        <h3 className="text-lg font-bold text-slate-800 capitalize">{manageSection} List</h3>
                        <p className="text-sm text-slate-500">Manage your academic resources</p>
                    </div>
                    <button
                        onClick={() => setResourceModal({ isOpen: true, type: manageSection, mode: 'add', data: {} })}
                        className="px-4 py-2 bg-indigo-600 text-white text-sm font-bold rounded-lg hover:bg-indigo-700 flex items-center gap-2"
                    >
                        <Plus size={16} /> Add {manageSection.slice(0, -1)}
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-100 text-slate-500 font-bold uppercase text-xs">
                            <tr>
                                {columns.map((col: any, idx) => <th key={idx} className="p-4">{col.label}</th>)}
                                <th className="p-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {items.map((item: any) => (
                                <tr key={item.id} className="hover:bg-slate-50 transition-colors group">
                                    {columns.map((col: any, idx) => (
                                        <td key={idx} className="p-4 text-slate-700">
                                            {col.render ? col.render(item) : item[col.key]}
                                        </td>
                                    ))}
                                    <td className="p-4 text-right">
                                        <div className="flex items-center justify-end gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => setResourceModal({ isOpen: true, type: manageSection, mode: 'edit', data: item })}
                                                className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                                                title="Edit"
                                                type="button"
                                            >
                                                <Edit size={16} />
                                            </button>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); handleDeleteResource(manageSection, item.id); }}
                                                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                                                title="Delete"
                                                type="button"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {items.length === 0 && (
                                <tr>
                                    <td colSpan={columns.length + 1} className="p-8 text-center text-slate-400 italic">
                                        No {manageSection} found. Add some to get started.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    };

    const renderEditSlotModal = () => {
        if (!editSlotModal || !editSlotModal.isOpen) return null;

        // Filter logic for search
        const filteredSubjects = data.subjects.filter(s => s.name.toLowerCase().includes(resourceSearch.toLowerCase()));
        const filteredFaculty = data.faculties.filter(f => f.name.toLowerCase().includes(resourceSearch.toLowerCase()));

        // Get busy info for validation display
        const currentDay = editSlotModal.day;
        const currentSlot = editSlotModal.slotId;

        return (
            <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center backdrop-blur-sm p-4">
                <div className="bg-white rounded-xl shadow-2xl w-[600px] max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
                    <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                        <h3 className="font-bold text-slate-800 flex items-center gap-2">
                            <Edit2 size={18} className="text-indigo-600" />
                            Edit Slot: {DAYS[currentDay]} {TEACHING_SLOTS[currentSlot]?.startTime}
                        </h3>
                        <button onClick={() => setEditSlotModal(null)} className="p-1 hover:bg-slate-200 rounded-full transition-colors"><X size={20} className="text-slate-500" /></button>
                    </div>

                    <div className="p-6 overflow-y-auto flex-1 space-y-6">
                        {/* Subject Selection */}
                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Subject</label>
                            <select
                                value={editSubjectId}
                                onChange={(e) => {
                                    setEditSubjectId(e.target.value);
                                    // Auto-select faculty if only one handles it
                                    const handlers = data.faculties.filter(f => f.subjectsHandled.includes(e.target.value));
                                    if (handlers.length === 1) setEditFacultyId(handlers[0].id);
                                }}
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
                            >
                                <option value="">Select Subject...</option>
                                <option value="SELF_STUDY">Self Study / Library</option>
                                {data.subjects.map(s => <option key={s.id} value={s.id}>{s.name} ({s.type})</option>)}
                            </select>
                        </div>

                        {/* Faculty Selection with Visual Timeline */}
                        {editSubjectId && editSubjectId !== 'SELF_STUDY' && (
                            <div className="space-y-3">
                                <label className="text-xs font-bold text-slate-500 uppercase block">Assign Faculty</label>
                                <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar pr-2">
                                    {data.faculties
                                        .filter(f => f.subjectsHandled.includes(editSubjectId))
                                        .map(f => (
                                            <div
                                                key={f.id}
                                                onClick={() => setEditFacultyId(f.id)}
                                                className={`p-3 rounded-lg border cursor-pointer transition-all ${editFacultyId === f.id ? 'bg-indigo-50 border-indigo-500 ring-1 ring-indigo-500' : 'bg-white border-slate-200 hover:border-indigo-300'}`}
                                            >
                                                <div className="flex justify-between items-center mb-2">
                                                    <span className="font-bold text-sm text-slate-700">{f.name}</span>
                                                    <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded text-slate-500">{f.id}</span>
                                                </div>
                                                {/* Availability Strip */}
                                                <MiniDayTimeline
                                                    day={currentDay}
                                                    targetSlotId={currentSlot}
                                                    resourceId={f.id}
                                                    resourceType="faculty"
                                                    entries={data.entries}
                                                    unavailableSlots={f.unavailableSlots}
                                                />
                                            </div>
                                        ))}
                                    {data.faculties.filter(f => f.subjectsHandled.includes(editSubjectId)).length === 0 && (
                                        <p className="text-sm text-red-500 italic p-2">No faculty mapped to this subject.</p>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Room Selection */}
                        <div>
                            <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Room</label>
                            <div className="grid grid-cols-2 gap-3">
                                {data.rooms.map(r => (
                                    <div
                                        key={r.id}
                                        onClick={() => setEditRoomId(r.id)}
                                        className={`p-3 rounded-lg border cursor-pointer text-sm ${editRoomId === r.id ? 'bg-orange-50 border-orange-500 ring-1 ring-orange-500' : 'bg-white border-slate-200 hover:border-orange-300'}`}
                                    >
                                        <div className="font-bold text-slate-700">{r.name}</div>
                                        <div className="text-xs text-slate-500 flex justify-between mt-1">
                                            <span>Cap: {r.capacity}</span>
                                            <span>{r.type}</span>
                                        </div>
                                        <MiniDayTimeline
                                            day={currentDay}
                                            targetSlotId={currentSlot}
                                            resourceId={r.id}
                                            resourceType="room"
                                            entries={data.entries}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>

                    <div className="p-5 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
                        {editSlotModal.entry && !editSlotModal.entry.isLocked && (
                            <button
                                onClick={() => {
                                    // Delete logic: filter out this entry
                                    setData(prev => ({
                                        ...prev,
                                        entries: prev.entries.filter(e => e.id !== editSlotModal.entry?.id)
                                    }));
                                    setEditSlotModal(null);
                                }}
                                className="mr-auto text-red-500 hover:text-red-700 text-sm font-semibold flex items-center gap-1"
                            >
                                <Trash2 size={16} /> Clear Slot
                            </button>
                        )}

                        <button onClick={() => setEditSlotModal(null)} className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-200 rounded-lg transition-colors">Cancel</button>
                        <button onClick={handleManualEdit} className="px-6 py-2 bg-indigo-600 text-white font-bold rounded-lg shadow-md hover:bg-indigo-700 transition-colors">Save Changes</button>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="flex bg-slate-50 min-h-screen font-sans">
            {/* Sidebar */}
            <div className="w-64 bg-slate-900 text-slate-300 flex flex-col h-screen fixed left-0 top-0 shadow-xl z-20">
                <div className="p-6 border-b border-slate-800">
                    <h1 className="text-xl font-bold text-white flex items-center gap-2">
                        <BrainCircuit className="text-indigo-500" />
                        OptiSchedule
                    </h1>
                    <p className="text-xs mt-1 text-slate-500">AI & DS Planner</p>
                </div>
                <nav className="flex-1 p-4 space-y-2">
                    <button onClick={() => setActiveTab('timetable')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === 'timetable' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800'}`}><Calendar size={18} /> Timetable</button>
                    <button onClick={() => setActiveTab('dashboard')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeTab === 'dashboard' ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800'}`}><BarChart3 size={18} /> Analytics</button>
                    <div className="pt-4 pb-2 text-xs font-bold uppercase text-slate-600 px-4">Configuration</div>
                    <button onClick={() => { setActiveTab('manage'); setManageSection('faculty'); }} className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm transition-all ${activeTab === 'manage' && manageSection === 'faculty' ? 'bg-slate-800 text-white' : 'hover:text-white'}`}><Users size={16} /> Faculty</button>
                    <button onClick={() => { setActiveTab('manage'); setManageSection('subjects'); }} className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm transition-all ${activeTab === 'manage' && manageSection === 'subjects' ? 'bg-slate-800 text-white' : 'hover:text-white'}`}><BookOpen size={16} /> Subjects</button>
                    <button onClick={() => { setActiveTab('manage'); setManageSection('rooms'); }} className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm transition-all ${activeTab === 'manage' && manageSection === 'rooms' ? 'bg-slate-800 text-white' : 'hover:text-white'}`}><Settings size={16} /> Rooms</button>
                    <button onClick={() => { setActiveTab('manage'); setManageSection('classes'); }} className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm transition-all ${activeTab === 'manage' && manageSection === 'classes' ? 'bg-slate-800 text-white' : 'hover:text-white'}`}><GraduationCap size={16} /> Classes</button>
                </nav>

                <div className="p-4 border-t border-slate-800">
                    {activeTab === 'timetable' && viewMode === 'student' && (
                        <>
                            <label className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-2 mb-2"><GraduationCap size={12} /> Select Class</label>
                            <select value={selectedClassId} onChange={(e) => setSelectedClassId(e.target.value)} className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-lg p-2.5 focus:ring-1 focus:ring-indigo-500 outline-none hover:bg-slate-750 transition-colors cursor-pointer">
                                {data.classGroups.map(cg => <option key={cg.id} value={cg.id}>{cg.name}</option>)}
                            </select>
                        </>
                    )}
                    {activeTab === 'timetable' && viewMode === 'staff' && (
                        <>
                            <div className="mb-6 space-y-5">
                                <div>
                                    <label className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-2 mb-2"><Filter size={12} /> Year Filter</label>
                                    <div className="flex bg-slate-800 p-1 rounded-lg border border-slate-700">
                                        {(['ALL', 'II', 'III'] as const).map(year => (
                                            <button
                                                key={year}
                                                onClick={() => setFacultyYearFilter(year)}
                                                className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${facultyYearFilter === year ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700'}`}
                                            >
                                                {year === 'ALL' ? 'All' : year}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <label className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-2 mb-2"><BookOpen size={12} /> Subject Filter</label>
                                    <select
                                        value={facultySubjectFilter}
                                        onChange={(e) => setFacultySubjectFilter(e.target.value)}
                                        className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-lg p-2.5 focus:ring-1 focus:ring-indigo-500 outline-none cursor-pointer"
                                    >
                                        <option value="ALL">All Subjects</option>
                                        {data.subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>
                                </div>
                            </div>

                            <label className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-2 mb-2"><Users size={12} /> Select Faculty</label>
                            <select value={selectedFacultyId} onChange={(e) => setSelectedFacultyId(e.target.value)} className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-lg p-2.5 focus:ring-1 focus:ring-indigo-500 outline-none cursor-pointer">
                                {filteredFacultyList.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                            </select>
                            {filteredFacultyList.length === 0 && <p className="text-xs text-red-400 mt-2 flex items-center gap-1"><AlertTriangle size={10} /> No faculty found.</p>}
                        </>
                    )}

                    <div className="mt-6 pt-6 border-t border-slate-800">
                        <button onClick={handleResetData} className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-slate-800 hover:bg-red-900/80 text-slate-400 hover:text-white text-xs font-medium rounded-lg transition-all group">
                            <Database size={12} className="group-hover:text-red-300" /> Reset Data
                        </button>
                    </div>
                </div>
            </div>

            <main className="ml-64 flex-1">
                {/* Top Bar */}
                <header className="bg-white border-b border-slate-200 sticky top-0 z-10 px-8 py-4 flex justify-between items-center shadow-sm h-20">
                    <div>
                        <h2 className="text-xl font-bold text-slate-800 tracking-tight">
                            {activeTab === 'timetable' ?
                                (viewMode === 'student' ?
                                    <span className="flex items-center gap-2"><GraduationCap className="text-indigo-600" /> {getCurrentClassGroup().name}</span> :
                                    <span className="flex items-center gap-2"><Users className="text-indigo-600" /> {getCurrentFaculty().name}</span>)
                                : activeTab === 'dashboard' ? 'Analytics Dashboard' : `Manage ${manageSection}`}
                        </h2>
                    </div>

                    {activeTab === 'timetable' && (
                        <div className="flex gap-4 items-center">
                            <div className="flex bg-slate-100 p-1.5 rounded-xl border border-slate-200">
                                <button onClick={() => setViewMode('student')} className={`px-4 py-1.5 text-sm rounded-lg transition-all font-semibold flex items-center gap-2 ${viewMode === 'student' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}>
                                    <GraduationCap size={16} /> Student
                                </button>
                                <button onClick={() => setViewMode('staff')} className={`px-4 py-1.5 text-sm rounded-lg transition-all font-semibold flex items-center gap-2 ${viewMode === 'staff' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}>
                                    <Users size={16} /> Staff
                                </button>
                            </div>

                            <div className="h-8 w-px bg-slate-200 mx-2"></div>

                            <button onClick={handleGenerate} disabled={generating} className={`px-6 py-2.5 text-sm font-bold text-white rounded-xl shadow-lg flex items-center gap-2 transition-all transform active:scale-95 ${generating ? 'bg-slate-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-200'}`}>
                                {generating ? <><RefreshCw className="animate-spin" size={18} /> Optimizing...</> : <><BrainCircuit size={18} /> Auto-Generate</>}
                            </button>

                            <div className="flex rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                                <button onClick={handleExportPDF} className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border-r border-slate-200 flex items-center gap-2 transition-colors" title="Export PDF"><Download size={16} /> PDF</button>
                                <button onClick={handleExportXLSX} className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 flex items-center gap-2 transition-colors" title="Export Excel"><FileSpreadsheet size={16} /> XLSX</button>
                            </div>
                        </div>
                    )}
                </header>

                {/* Status Bar */}
                {statusMessage && (
                    <div className={`mx-8 mt-6 p-4 rounded-xl flex justify-between items-center shadow-sm animate-in fade-in slide-in-from-top-2 duration-300 ${statusMessage.type === 'success' ? 'bg-emerald-50 text-emerald-900 border border-emerald-100' : 'bg-red-50 text-red-900 border border-red-100'}`}>
                        <div className="flex items-center gap-3">
                            <div className={`p-1 rounded-full ${statusMessage.type === 'success' ? 'bg-emerald-100' : 'bg-red-100'}`}>
                                {statusMessage.type === 'success' ? <CheckCircle size={18} className="text-emerald-600" /> : <AlertTriangle size={18} className="text-red-600" />}
                            </div>
                            <span className="font-semibold text-sm">{statusMessage.text}</span>
                        </div>
                        {statusMessage.type === 'error' && statusMessage.details && (
                            <button onClick={() => setErrorDetailsModal(true)} className="text-xs px-3 py-1.5 bg-white border border-red-200 rounded-lg font-semibold hover:bg-red-50 transition-colors shadow-sm">View Conflicts</button>
                        )}
                    </div>
                )}

                {/* Content Area */}
                <div className="p-8">
                    {activeTab === 'manage' && renderManageView()}
                    {activeTab === 'dashboard' && renderDashboard()}
                    {activeTab === 'timetable' && (
                        <TimetableGrid
                            entries={data.entries}
                            mode={viewMode}
                            targetId={viewMode === 'student' ? selectedClassId : selectedFacultyId}
                            classGroups={data.classGroups}
                            subjects={data.subjects}
                            faculties={data.faculties}
                            rooms={data.rooms}
                            onEditSlot={(day, slotId, entry) => setEditSlotModal({ isOpen: true, day, slotId, entry })}
                        />
                    )}
                </div>
            </main>

            {/* Modals */}
            {renderResourceModal()}
            {renderEditSlotModal()}

            {/* Error Details Modal */}
            {errorDetailsModal && statusMessage?.details && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-2xl p-6 w-[700px] max-h-[80vh] flex flex-col animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-100">
                            <h3 className="text-lg font-bold text-red-700 flex items-center gap-2"><AlertTriangle /> Scheduling Conflicts</h3>
                            <button onClick={() => setErrorDetailsModal(false)} className="p-1 hover:bg-slate-100 rounded-full"><XCircle className="text-slate-400 hover:text-slate-600" /></button>
                        </div>
                        <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                            {statusMessage.details.map((item, idx) => (
                                <div key={idx} className="bg-red-50 border border-red-100 p-4 rounded-lg text-sm text-red-900 flex flex-col gap-2">
                                    <span className="font-bold border-b border-red-200 pb-1">{item.task}</span>
                                    <span className="text-xs text-red-700 leading-relaxed bg-white/50 p-2 rounded whitespace-pre-wrap font-mono">{item.reason}</span>
                                </div>
                            ))}
                        </div>
                        <div className="mt-4 pt-4 border-t border-slate-100 flex justify-end">
                            <button onClick={() => setErrorDetailsModal(false)} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-lg transition-colors">Close</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default App;