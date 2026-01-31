
import { generateSchedule } from '../services/scheduler';
import { INITIAL_FACULTY, INITIAL_SUBJECTS, INITIAL_ROOMS, INITIAL_CLASSES, PRESET_ENTRIES } from '../constants';
import { ScheduleEntry } from '../types';

console.log("Starting Scheduler Test...");

const initialEntries: ScheduleEntry[] = PRESET_ENTRIES;

const startTime = Date.now();
const result = generateSchedule(
    INITIAL_FACULTY,
    INITIAL_SUBJECTS,
    INITIAL_ROOMS,
    INITIAL_CLASSES,
    initialEntries
);
const duration = Date.now() - startTime;

console.log(`Scheduler finished in ${duration}ms`);
console.log(`Success: ${result.success}`);
console.log(`Total Entries: ${result.entries.length}`);

if (result.success) {
    console.log("Schedule generated successfully!");
} else {
    console.error("Scheduling failed.");
    console.log("Unscheduled Tasks:", result.unscheduled);
}
