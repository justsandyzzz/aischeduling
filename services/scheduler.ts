import { Faculty, Subject, Room, ClassGroup, ScheduleEntry, SubjectType, RoomType } from '../types';
import { TEACHING_SLOTS, DAYS, CLASS_HOME_ROOMS, ELECTIVE_SUBJECTS } from '../constants';

// --- Types ---

interface Move {
    day: number;
    startSlot: number;
    endSlot: number; // Exclusive
    facultyId: string;
    roomId: string;
    score: number; // Static preference score
}

interface Task {
    id: string;
    subjectId: string;
    classGroupId: string;
    duration: number;
    type: SubjectType;
    requiredRoomType: RoomType;
    studentCount: number;
    initialDomain: Move[];
}

interface SolverContext {
    classGroupMap: Map<string, string>;
    deadline: number;
    baseFacultyLoads: Map<string, number>;
    baseFacultyDailyLoads: Map<string, number[]>;
    facultyLimits: Map<string, { maxDay: number; maxWeek: number }>;
    strategy: 'BALANCED' | 'LCV';
    allowOverload: boolean;
}

// --- Constraints & Helpers ---

const isOverlapping = (moveA: Move, moveB: Move): boolean => {
    if (moveA.day !== moveB.day) return false;
    return Math.max(moveA.startSlot, moveB.startSlot) < Math.min(moveA.endSlot, moveB.endSlot);
};

const isConflict = (moveA: Move, moveB: Move, classA: string, classB: string): boolean => {
    if (!isOverlapping(moveA, moveB)) return false;
    if (classA === classB) return true; // Class collision
    if (moveA.facultyId === moveB.facultyId) return true; // Faculty collision
    if (moveA.roomId === moveB.roomId) return true; // Room collision
    return false;
};

const calculateStaticScore = (
    day: number,
    startSlot: number,
    duration: number,
    taskType: SubjectType,
    room: Room,
    studentCount: number
): number => {
    let score = 0;
    // Time Preferences
    if (taskType === SubjectType.LAB) {
        if (startSlot >= 3) score += 50;
        else score -= 20;
    } else {
        if (startSlot <= 3) score += 40;
    }
    // Room Utilization
    if (room.capacity > 0) {
        score += (studentCount / room.capacity) * 30;
    }
    return score;
};

// --- Detailed Diagnostics ---

const diagnoseConflict = (
    task: Task,
    faculties: Faculty[],
    rooms: Room[],
    lockedEntries: ScheduleEntry[],
    baseFacultyLoads: Map<string, number>,
    baseFacultyDailyLoads: Map<string, number[]>,
    allowOverload: boolean
): string => {
    const validFaculties = faculties.filter(f => f.subjectsHandled.includes(task.subjectId));
    if (validFaculties.length === 0) return "Configuration Error: No faculty assigned to subject.";

    const validRooms = rooms.filter(r => r.type === task.requiredRoomType && r.capacity >= task.studentCount);
    if (validRooms.length === 0) return `Configuration Error: No ${task.requiredRoomType} room with capacity >= ${task.studentCount}.`;

    // 1. Check Weekly Limits (if not allowed to overload)
    if (!allowOverload) {
        const availableFaculties = validFaculties.filter(f => {
            const load = baseFacultyLoads.get(f.id) || 0;
            return load + task.duration <= f.maxHoursPerWeek;
        });
        if (availableFaculties.length === 0) {
            const names = validFaculties.map(f => `${f.name} (${baseFacultyLoads.get(f.id) || 0}/${f.maxHoursPerWeek})`).join(', ');
            return `Faculty Overload: All eligible faculty have reached weekly limits. [${names}]`;
        }
    }

    // 2. Deep Slot Analysis
    let totalSlots = 0;
    let validStartSlots = 0; // Slots where a block COULD start (contiguous check)
    let failures = {
        lunch: 0,
        classBusy: 0,
        facultyBusy: 0, // Busy or Daily Limit reached
        roomBusy: 0
    };

    for (let day = 0; day < DAYS.length; day++) {
        for (let slotId = 0; slotId <= TEACHING_SLOTS.length - task.duration; slotId++) {
            const indices = Array.from({ length: task.duration }, (_, i) => slotId + i);

            // Lunch Constraint
            if (indices.includes(3) && indices.includes(4)) {
                failures.lunch++;
                continue;
            }

            totalSlots++;
            validStartSlots++;

            // Check Class Availability
            const classBusy = indices.some(sId => lockedEntries.some(e => e.day === day && e.slotId === sId && e.classGroupId === task.classGroupId));
            if (classBusy) {
                failures.classBusy++;
                continue;
            }

            // Check Faculty Availability (at least one must be free)
            const freeFaculty = validFaculties.find(f => {
                // Check locks & unavailability
                const busy = indices.some(sId =>
                    f.unavailableSlots.some(u => u.day === day && u.slotId === sId) ||
                    lockedEntries.some(e => e.day === day && e.slotId === sId && e.facultyId === f.id)
                );
                if (busy) return false;

                // Check Daily Limit
                if (!allowOverload) {
                    const dailyLoad = baseFacultyDailyLoads.get(f.id)?.[day] || 0;
                    if (dailyLoad + task.duration > f.maxHoursPerDay) return false;
                }
                return true;
            });

            if (!freeFaculty) {
                failures.facultyBusy++;
                continue;
            }

            // Check Room Availability (at least one must be free)
            const freeRoom = validRooms.find(r => {
                return !indices.some(sId => lockedEntries.some(e => e.day === day && e.slotId === sId && e.roomId === r.id));
            });

            if (!freeRoom) {
                failures.roomBusy++;
                continue;
            }
        }
    }

    // Explicitly check for fragmentation
    if (validStartSlots === 0) {
        return `Contiguity Error: Cannot find ${task.duration} continuous slots (blocked by lunch or day boundaries).`;
    }

    if (failures.classBusy + failures.lunch === totalSlots + failures.lunch) return "Time Conflict: Class schedule is fully booked or slots are blocked by locks.";
    if (failures.facultyBusy > 0 && (failures.facultyBusy + failures.classBusy + failures.lunch >= totalSlots + failures.lunch))
        return "Faculty Unavailability: Eligible faculty are busy, unavailable, or hit daily limits during all free class slots.";
    if (failures.roomBusy > 0 && (failures.roomBusy + failures.facultyBusy + failures.classBusy + failures.lunch >= totalSlots + failures.lunch))
        return "Room Shortage: No matching rooms available during valid time slots.";

    return "Complex Constraint: No valid slot found due to a combination of locked sessions, limits, and resource availability.";
};


// --- AC-3 Constraint Propagation ---
const runAC3 = (tasks: Task[]): boolean => {
    let queue: [Task, Task][] = [];

    // Initial population of arcs
    for (let i = 0; i < tasks.length; i++) {
        for (let j = i + 1; j < tasks.length; j++) {
            queue.push([tasks[i], tasks[j]]);
            queue.push([tasks[j], tasks[i]]);
        }
    }

    while (queue.length > 0) {
        const [ti, tj] = queue.shift()!;
        if (revise(ti, tj)) {
            if (ti.initialDomain.length === 0) return false; // Domain wipeout
            // Neighbor re-queueing omitted for performance in JS context
            // In a strict solver we would re-add neighbors here.
        }
    }
    return true;
};

const revise = (ti: Task, tj: Task): boolean => {
    let revised = false;
    const originalDomain = ti.initialDomain;
    const cleanDomain: Move[] = [];

    for (const x of originalDomain) {
        let compatibleFound = false;
        for (const y of tj.initialDomain) {
            if (!isConflict(x, y, ti.classGroupId, tj.classGroupId)) {
                compatibleFound = true;
                break;
            }
        }
        if (compatibleFound) {
            cleanDomain.push(x);
        } else {
            revised = true;
        }
    }

    if (revised) {
        ti.initialDomain = cleanDomain;
    }
    return revised;
};

// --- Heuristic Evaluation ---

const evaluateMoveQuality = (
    move: Move,
    task: Task,
    currentAssignments: Map<string, Move>,
    context: SolverContext
): number => {
    let penalty = 0;
    const { facultyId, classGroupId } = { facultyId: move.facultyId, classGroupId: task.classGroupId };

    // Context Data
    const facultyMoves: Move[] = [];
    const classMoves: Move[] = [];

    // We iterate over the assignments map. Note: In solveCSP, keys are task IDs.
    // We need to match tasks to class groups.
    for (const [tId, m] of currentAssignments.entries()) {
        if (m.facultyId === facultyId) facultyMoves.push(m);
        if (context.classGroupMap.get(tId) === classGroupId) classMoves.push(m);
    }

    // --- 1. Faculty Constraints ---

    // A. Daily Limit (Hard/Strong Soft)
    const baseDaily = context.baseFacultyDailyLoads.get(facultyId)?.[move.day] || 0;
    const dynamicDaily = facultyMoves
        .filter(m => m.day === move.day)
        .reduce((acc, m) => acc + (m.endSlot - m.startSlot), 0);

    const dailyTotal = baseDaily + dynamicDaily + task.duration;
    const limits = context.facultyLimits.get(facultyId);

    if (limits && dailyTotal > limits.maxDay) {
        if (context.allowOverload) penalty -= 5000;
        else return -100000; // Hard Fail
    }

    // B. Weekly Limit (Hard/Strong Soft)
    const baseWeekly = context.baseFacultyLoads.get(facultyId) || 0;
    const dynamicWeekly = facultyMoves.reduce((acc, m) => acc + (m.endSlot - m.startSlot), 0);
    const weeklyTotal = baseWeekly + dynamicWeekly + task.duration;

    if (limits && weeklyTotal > limits.maxWeek) {
        if (context.allowOverload) penalty -= 5000;
        else return -100000; // Hard Fail
    }

    // C. Burnout Prevention (Consecutive Hours > 4)
    // We check dynamic moves + this move. Best effort without knowing locked entry timings perfectly.
    const dayMoves = facultyMoves.filter(m => m.day === move.day);
    dayMoves.push(move);
    dayMoves.sort((a, b) => a.startSlot - b.startSlot);

    let consecutive = 0;
    let maxConsecutive = 0;
    let lastEnd = -1;

    for (const m of dayMoves) {
        if (lastEnd !== -1 && m.startSlot === lastEnd) {
            consecutive += (m.endSlot - m.startSlot);
        } else {
            consecutive = (m.endSlot - m.startSlot);
        }
        lastEnd = m.endSlot;
        if (consecutive > maxConsecutive) maxConsecutive = consecutive;
    }

    if (maxConsecutive > 4) {
        penalty -= 2000; // High penalty for burnout risk
    }

    // D. Load Balancing (Prefer faculty with < 70% load)
    if (limits) {
        const loadRatio = weeklyTotal / limits.maxWeek;
        if (loadRatio > 0.8) penalty -= 300; // Penalize if getting full
        else if (loadRatio < 0.5) penalty += 100; // Reward if empty
    }

    // E. Efficiency (Avoid single isolated hours)
    // If this is the ONLY task on this day for this faculty, small penalty to encourage clumping
    // Note: We only know about CURRENT assignments.
    const hasOtherTasksToday = dayMoves.length > 1; // Includes current move
    if (!hasOtherTasksToday && dynamicWeekly > 0) {
        penalty -= 50; // Slight preference to stack days rather than spread thin
    }

    // --- 2. Student Constraints ---

    // A. Daily Load (Soft)
    const classDailyLoad = classMoves.filter(m => m.day === move.day).reduce((acc, m) => acc + (m.endSlot - m.startSlot), 0);
    if (classDailyLoad + task.duration > 7) penalty -= 500;

    // B. Gaps (Soft)
    const dayClassMoves = [...classMoves.filter(m => m.day === move.day), move].sort((a, b) => a.startSlot - b.startSlot);
    let gapPenalty = 0;
    for (let i = 0; i < dayClassMoves.length - 1; i++) {
        const gap = dayClassMoves[i + 1].startSlot - dayClassMoves[i].endSlot;
        if (gap > 0) {
            gapPenalty += 80 * gap; // Increased gap penalty
            if (gap === 1) gapPenalty += 150; // 1 hr gap is very awkward, increased penalty
        }
    }
    penalty -= gapPenalty;

    // C. Same Subject Continuity (Anti-Fragmentation)
    // If we have assigned the same subject on this day, it MUST be adjacent.
    for (const [tId, m] of currentAssignments.entries()) {
        if (context.classGroupMap.get(tId) === classGroupId && m.day === move.day) {
            const currentSubId = task.subjectId;
            if (tId.includes(`-${currentSubId}-`)) {
                // Found another part of the same subject on the same day
                // Check adjacency
                const isAdjacent = (m.endSlot === move.startSlot) || (move.endSlot === m.startSlot);
                if (!isAdjacent) {
                    // Massive penalty for non-adjacent split sessions
                    penalty -= 5000;
                } else {
                    // Bonus for adjacency
                    penalty += 500;
                }
            }
        }
    }

    return penalty;
};

// --- Backtracking Solver ---

const solveCSP = (
    unassignedTasks: Task[],
    domains: Map<string, Move[]>,
    assignments: Map<string, Move>,
    context: SolverContext
): Map<string, Move> | null => {

    if (unassignedTasks.length === 0) return assignments;
    if (Date.now() > context.deadline) return null;

    // 1. Variable Ordering: MRV (Minimum Remaining Values)
    let bestTask: Task | null = null;
    let minMoves = Infinity;

    for (const task of unassignedTasks) {
        const moveCount = domains.get(task.id)?.length || 0;
        if (moveCount === 0) return null; // Domain Wipeout
        if (moveCount < minMoves) {
            minMoves = moveCount;
            bestTask = task;
        }
    }

    if (!bestTask) return null;

    const currentTask = bestTask;
    const remainingTasks = unassignedTasks.filter(t => t.id !== currentTask.id);
    const moves = domains.get(currentTask.id) || [];

    // 2. Value Ordering
    let sortedMoves: Move[] = [...moves];

    if (context.strategy === 'LCV') {
        // Least Constraining Value Approximation WITH Heuristic Blend
        // We compute Quality (Local) and Conflicts (Future Impact)
        const moveMetrics = sortedMoves.map(move => {
            const quality = evaluateMoveQuality(move, currentTask, assignments, context);

            // Approximate conflicts
            let conflicts = 0;
            const sampleSize = Math.min(remainingTasks.length, 5);
            for (let i = 0; i < sampleSize; i++) {
                const neighbor = remainingTasks[i];
                const neighborDomain = domains.get(neighbor.id) || [];
                conflicts += neighborDomain.filter(m => isConflict(move, m, currentTask.classGroupId, neighbor.classGroupId)).length;
            }
            return { move, quality, conflicts };
        });

        // Sort: Primary = Minimal Conflicts, Secondary = Max Quality
        moveMetrics.sort((a, b) => {
            if (a.conflicts !== b.conflicts) return a.conflicts - b.conflicts;
            return b.quality - a.quality; // Descending quality (higher is better/less negative)
        });

        sortedMoves = moveMetrics.map(m => m.move);

    } else {
        // Balanced Strategy: Score + Randomness
        sortedMoves.sort((a, b) => (b.score + Math.random() * 10) - (a.score + Math.random() * 10));
    }

    // 3. Search
    for (const move of sortedMoves) {
        // Quality Check (Hard Filter)
        const quality = evaluateMoveQuality(move, currentTask, assignments, context);

        // Thresholds based on strategy
        const threshold = context.strategy === 'LCV' ? -90000 : -2000;
        if (quality <= threshold) continue;

        // Forward Checking
        const nextDomains = new Map<string, Move[]>();
        let consistent = true;

        for (const neighbor of remainingTasks) {
            const neighborDomain = domains.get(neighbor.id) || [];
            const filtered = neighborDomain.filter(m => !isConflict(move, m, currentTask.classGroupId, neighbor.classGroupId));

            if (filtered.length === 0) {
                consistent = false;
                break;
            }
            nextDomains.set(neighbor.id, filtered);
        }

        if (consistent) {
            assignments.set(currentTask.id, move);
            const result = solveCSP(remainingTasks, nextDomains, assignments, context);
            if (result) return result;
            assignments.delete(currentTask.id);
        }
    }

    return null;
};

// --- Domain Builder ---

const buildDomains = (
    tasks: Task[],
    faculties: Faculty[],
    rooms: Room[],
    lockedEntries: ScheduleEntry[],
    lockedSignatures: Set<string>,
    baseFacultyLoads: Map<string, number>,
    baseFacultyDailyLoads: Map<string, number[]>,
    allowOverload: boolean
): { tasks: Task[], unscheduled: any[] } => {

    const unscheduled: any[] = [];
    const processedTasks: Task[] = [];

    for (const task of tasks) {
        // Re-fetch clean copy for domain
        const taskCopy = { ...task, initialDomain: [] as Move[] };

        const validFaculties = faculties.filter(f => f.subjectsHandled.includes(task.subjectId));
        let validRooms = rooms.filter(r => r.type === task.requiredRoomType && r.capacity >= task.studentCount);

        // Home Room Preference (Softened in overload mode? No, keeping hard for now unless empty)
        if (task.type === SubjectType.THEORY && !ELECTIVE_SUBJECTS.includes(task.subjectId)) {
            const homeRoomId = CLASS_HOME_ROOMS[task.classGroupId];
            if (homeRoomId && validRooms.some(r => r.id === homeRoomId)) {
                validRooms = validRooms.filter(r => r.id === homeRoomId);
            }
        }

        if (validFaculties.length === 0 || validRooms.length === 0) {
            unscheduled.push({ task: task.id, reason: "Configuration: Resource missing (Faculty/Room)" });
            continue;
        }

        const domain: Move[] = [];

        for (let day = 0; day < DAYS.length; day++) {
            for (let slotId = 0; slotId <= TEACHING_SLOTS.length - task.duration; slotId++) {
                const indices = Array.from({ length: task.duration }, (_, i) => slotId + i);

                // Lunch Constraint
                if (indices.includes(3) && indices.includes(4)) continue;

                // Locked Slot Collision
                if (indices.some(sId => lockedSignatures.has(`${day}-${sId}-${task.classGroupId}`))) continue;

                for (const fac of validFaculties) {
                    // Availability Check
                    if (indices.some(sId => fac.unavailableSlots.some(u => u.day === day && u.slotId === sId))) continue;

                    // Locked Faculty Collision
                    if (indices.some(sId => lockedEntries.some(e => e.day === day && e.slotId === sId && e.facultyId === fac.id))) continue;

                    // Load Limits (Skip if strict mode, ignore if overload mode)
                    if (!allowOverload) {
                        const lockedWeek = baseFacultyLoads.get(fac.id) || 0;
                        if (lockedWeek + task.duration > fac.maxHoursPerWeek) continue;

                        const lockedDay = baseFacultyDailyLoads.get(fac.id)?.[day] || 0;
                        if (lockedDay + task.duration > fac.maxHoursPerDay) continue;
                    }

                    for (const room of validRooms) {
                        // Locked Room Collision
                        if (indices.some(sId => lockedEntries.some(e => e.day === day && e.slotId === sId && e.roomId === room.id))) continue;

                        const score = calculateStaticScore(day, slotId, task.duration, task.type, room, task.studentCount);
                        domain.push({
                            day,
                            startSlot: slotId,
                            endSlot: slotId + task.duration,
                            facultyId: fac.id,
                            roomId: room.id,
                            score
                        });
                    }
                }
            }
        }

        if (domain.length === 0) {
            // DIAGNOSE FAILURE
            const reason = diagnoseConflict(task, faculties, rooms, lockedEntries, baseFacultyLoads, baseFacultyDailyLoads, allowOverload);
            unscheduled.push({ task: task.id, reason });
        } else {
            taskCopy.initialDomain = domain;
            processedTasks.push(taskCopy);
        }
    }

    return { tasks: processedTasks, unscheduled };
};

// --- Diagnostic Tool ---
// Retained for fallback if all else fails (rare)
const findBottlenecks = (tasks: Task[], faculties: Faculty[], rooms: Room[], lockedEntries: ScheduleEntry[]): any[] => {
    return tasks.map(t => {
        return { task: t.subjectId, reason: "Global Conflict: Solver timed out or hit dead-end. Try unlocking sessions." };
    });
};

// --- Public API ---

export interface SchedulerResult {
    success: boolean;
    entries: ScheduleEntry[];
    unscheduled: { task: string; reason: string }[];
}

export const generateSchedule = (
    faculties: Faculty[],
    subjects: Subject[],
    rooms: Room[],
    classGroups: ClassGroup[],
    existingEntries: ScheduleEntry[]
): SchedulerResult => {

    const lockedEntries = existingEntries.filter(e => e.isLocked);
    const lockedSignatures = new Set(lockedEntries.map(e => `${e.day}-${e.slotId}-${e.classGroupId}`));

    // 1. Calculate Baselines
    const baseFacultyLoads = new Map<string, number>();
    const baseFacultyDailyLoads = new Map<string, number[]>();
    const facultyLimits = new Map<string, { maxDay: number; maxWeek: number }>();

    faculties.forEach(f => {
        baseFacultyLoads.set(f.id, 0);
        baseFacultyDailyLoads.set(f.id, Array(DAYS.length).fill(0));
        facultyLimits.set(f.id, { maxDay: f.maxHoursPerDay, maxWeek: f.maxHoursPerWeek });
    });

    lockedEntries.forEach(e => {
        baseFacultyLoads.set(e.facultyId, (baseFacultyLoads.get(e.facultyId) || 0) + 1);
        const daily = baseFacultyDailyLoads.get(e.facultyId);
        if (daily) daily[e.day] += 1;
    });

    // 2. Generate Abstract Tasks
    const rawTasks: Task[] = [];
    const classGroupMap = new Map<string, string>();
    const taskNameMap = new Map<string, string>();

    classGroups.forEach(cg => {
        cg.subjectRequirements.forEach(subId => {
            const subject = subjects.find(s => s.id === subId);
            if (!subject) return;

            let remainingCredits = subject.credits;
            const lockedCount = lockedEntries.filter(e => e.classGroupId === cg.id && e.subjectId === subId).length;
            remainingCredits -= lockedCount;

            let part = 1;
            while (remainingCredits > 0) {
                const duration = Math.min(remainingCredits, subject.continuousSessions);
                const tId = `${cg.id}-${subject.id}-${part++}`;
                rawTasks.push({
                    id: tId,
                    subjectId: subject.id,
                    classGroupId: cg.id,
                    duration: duration,
                    type: subject.type,
                    requiredRoomType: subject.type === SubjectType.LAB ? RoomType.LAB : RoomType.CLASSROOM,
                    studentCount: cg.studentCount,
                    initialDomain: []
                });
                classGroupMap.set(tId, cg.id);
                taskNameMap.set(tId, `${cg.name}: ${subject.name}`);
                remainingCredits -= duration;
            }
        });
    });

    // 3. Multi-Stage Solver Loop
    const stages = [
        { name: 'Balanced', strategy: 'BALANCED', allowOverload: false, timeout: 4000 },
        { name: 'Feasibility', strategy: 'LCV', allowOverload: false, timeout: 8000 },
        { name: 'Emergency', strategy: 'LCV', allowOverload: true, timeout: 12000 }
    ] as const;

    for (const stage of stages) {
        // Build Domains for this strictness level
        const { tasks, unscheduled } = buildDomains(
            rawTasks, faculties, rooms, lockedEntries, lockedSignatures,
            baseFacultyLoads, baseFacultyDailyLoads, stage.allowOverload
        );

        if (unscheduled.length > 0) {
            // If this is the final stage or if the failure is NOT due to load limits (e.g. invalid config), return error immediately
            // unless it's just a 'tight constraint' that might pass in overload mode.
            // Actually, buildDomains already checks allowOverload. If it failed there, it failed.
            // The only exception is if we haven't tried allowOverload yet, and the error was limit-related.
            // But buildDomains returns specific errors.

            if (stage.allowOverload || !unscheduled.some(u => u.reason.includes("Overload") || u.reason.includes("Limit"))) {
                // Even emergency failed OR failure is configuration based
                // Map task IDs to names
                return {
                    success: false,
                    entries: lockedEntries,
                    unscheduled: unscheduled.map(u => ({ task: taskNameMap.get(u.task) || u.task, reason: u.reason }))
                };
            }
            continue; // Try next stage
        }

        // AC-3 Pre-processing
        if (!runAC3(tasks)) {
            console.warn(`AC-3 Failed for stage ${stage.name}`);
            continue;
        }

        // Prepare for Recursion
        const initialDomains = new Map<string, Move[]>();
        tasks.forEach(t => initialDomains.set(t.id, t.initialDomain));

        const assignments = solveCSP(
            tasks,
            initialDomains,
            new Map(),
            {
                classGroupMap,
                deadline: Date.now() + stage.timeout,
                baseFacultyLoads,
                baseFacultyDailyLoads,
                facultyLimits,
                strategy: stage.strategy,
                allowOverload: stage.allowOverload
            }
        );

        if (assignments) {
            // Success! Convert to Entries
            const newEntries: ScheduleEntry[] = [];
            for (const task of tasks) {
                const move = assignments.get(task.id);
                if (move) {
                    for (let i = 0; i < task.duration; i++) {
                        newEntries.push({
                            id: `auto-${task.id}-${i}`,
                            day: move.day,
                            slotId: move.startSlot + i,
                            subjectId: task.subjectId,
                            facultyId: move.facultyId,
                            roomId: move.roomId,
                            classGroupId: task.classGroupId,
                            isLocked: false
                        });
                    }
                }
            }
            return {
                success: true,
                entries: [...lockedEntries, ...newEntries],
                unscheduled: []
            };
        }
    }

    // 4. Final Fallback: Diagnostics
    const bottlenecks = findBottlenecks(rawTasks, faculties, rooms, lockedEntries);
    return {
        success: false,
        entries: lockedEntries,
        unscheduled: bottlenecks.map(b => ({ task: taskNameMap.get(b.task) || b.task, reason: b.reason }))
    };
};
