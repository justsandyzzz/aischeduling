import React, { useMemo } from 'react';
import {
    Users, BookOpen, Layout, GraduationCap, BarChart3, PieChart,
    Heart, AlertTriangle, Smile, Zap, Layers, Coffee, Info, Scale, ArrowRight,
    TrendingUp, Activity, Briefcase, Calendar, Clock
} from 'lucide-react';
import { TimetableState, Faculty } from '../types';
import { DAYS, TEACHING_SLOTS } from '../constants';

// --- Types (Internal) ---
interface WellnessFaculty extends Faculty {
    scheduledHours: number;
    utilization: number;
    status: string;
    color: string;
    icon: React.ElementType;
    burnoutEvents: number;
    burnoutDetails: string[];
    gapEvents: number;
    gapDetails: string[];
    healthIssues: string[];
}

interface DashboardProps {
    data: TimetableState;
}

const Dashboard: React.FC<DashboardProps> = ({ data }) => {

    // --- Analytics Logic ---
    const stats = useMemo(() => {
        const totalWeeklySlots = DAYS.length * TEACHING_SLOTS.length;

        // Subject Stats
        const theorySubjects = data.subjects.filter(s => s.type === 'Theory').length;
        const labSubjects = data.subjects.filter(s => s.type === 'Lab').length;

        // Faculty Stats
        const faculty = data.faculties.map(f => {
            const scheduledHours = data.entries.filter(e => e.facultyId === f.id).length;
            const utilization = Math.round((scheduledHours / f.maxHoursPerWeek) * 100);
            return { ...f, scheduledHours, utilization };
        }).sort((a, b) => b.utilization - a.utilization);

        // Workload Balance Stats
        const totalFacultyHours = faculty.reduce((sum, f) => sum + f.scheduledHours, 0);
        const avgWorkload = faculty.length > 0 ? totalFacultyHours / faculty.length : 0;

        // Standard Deviation
        const variance = faculty.reduce((sum, f) => sum + Math.pow(f.scheduledHours - avgWorkload, 2), 0) / (faculty.length || 1);
        const stdDev = Math.sqrt(variance);

        // Check for overall imbalance (StdDev > 3 is considered high for this dataset)
        const isWorkloadImbalanced = stdDev > 3;

        // Identify Imbalances (> 1.5 std dev from mean)
        const significantUnderloaded = faculty.filter(f => f.scheduledHours < (avgWorkload - 1.5 * stdDev));
        const significantOverloaded = faculty.filter(f => f.scheduledHours > (avgWorkload + 1.5 * stdDev));

        // Room Stats
        const rooms = data.rooms.map(r => {
            const usedSlots = data.entries.filter(e => e.roomId === r.id).length;
            const utilization = Math.round((usedSlots / totalWeeklySlots) * 100);
            return { ...r, usedSlots, utilization };
        }).sort((a, b) => b.utilization - a.utilization);

        // Wellness Analysis
        const wellness: WellnessFaculty[] = data.faculties.map(f => {
            const slots = data.entries.filter(e => e.facultyId === f.id);
            let burnoutEvents = 0; // > 4 hours straight
            let gapEvents = 0; // 1 hour gap
            const burnoutDetails: string[] = [];
            const gapDetails: string[] = [];

            DAYS.forEach((dayName, dayIndex) => {
                const daily = slots.filter(e => e.day === dayIndex).sort((a, b) => a.slotId - b.slotId);
                if (daily.length === 0) return;

                let consecutive = 1;
                for (let i = 0; i < daily.length - 1; i++) {
                    const diff = daily[i + 1].slotId - daily[i].slotId;
                    if (diff === 1) {
                        consecutive++;
                    } else {
                        if (diff === 2) {
                            gapEvents++;
                            gapDetails.push(`${dayName} (1h gap)`);
                        }
                        if (consecutive > 4) {
                            burnoutEvents++;
                            burnoutDetails.push(`${dayName} (${consecutive}h block)`);
                        }
                        consecutive = 1;
                    }
                }
                // Check last block
                if (consecutive > 4) {
                    burnoutEvents++;
                    burnoutDetails.push(`${dayName} (${consecutive}h block)`);
                }
            });

            // Re-calculate local stats for color logic
            const scheduledHours = slots.length;
            const utilization = (scheduledHours / f.maxHoursPerWeek) * 100;

            let status = 'Balanced';
            let color = 'text-emerald-600 bg-emerald-50 border-emerald-100';
            let icon = Smile;
            const healthIssues: string[] = [];

            if (utilization > 100) {
                status = 'Overloaded';
                color = 'text-red-600 bg-red-50 border-red-100';
                icon = AlertTriangle;
                healthIssues.push(`Over maximum load (${scheduledHours}/${f.maxHoursPerWeek} hrs)`);
            } else if (utilization < 50) {
                status = 'Underutilized';
                color = 'text-blue-600 bg-blue-50 border-blue-100';
                icon = Coffee;
                healthIssues.push(`Significant free capacity`);
            } else if (utilization > 90) {
                status = 'Heavy Load';
                color = 'text-amber-600 bg-amber-50 border-amber-100';
                icon = Activity;
            }

            if (burnoutEvents > 0) {
                if (status === 'Balanced') {
                    status = 'Burnout Risk';
                    color = 'text-pink-600 bg-pink-50 border-pink-100';
                    icon = Zap;
                }
                healthIssues.push(`${burnoutEvents} long teaching blocks (>4h)`);
            }

            if (gapEvents > 2) {
                if (status === 'Balanced') {
                    status = 'Fragmented';
                    color = 'text-orange-600 bg-orange-50 border-orange-100';
                    icon = Layers;
                }
                healthIssues.push(`${gapEvents} fragmented schedule gaps`);
            }

            if (healthIssues.length === 0) healthIssues.push("Schedule looks healthy");

            return { ...f, burnoutEvents, gapEvents, burnoutDetails, gapDetails, status, color, icon, healthIssues, scheduledHours, utilization };
        }).sort((a, b) => {
            const getScore = (s: string) => {
                if (s === 'Overloaded') return 5;
                if (s === 'Burnout Risk') return 4;
                if (s === 'Fragmented') return 3;
                if (s === 'Light Load') return 2;
                return 1;
            };
            return getScore(b.status) - getScore(a.status);
        });

        // Group Wellness by Year
        const wellnessByYear: Record<string, WellnessFaculty[]> = {};
        wellness.forEach(w => {
            const year = w.year || 'Other';
            if (!wellnessByYear[year]) wellnessByYear[year] = [];
            wellnessByYear[year].push(w);
        });

        const overloadedFaculty = faculty.filter(f => f.scheduledHours > f.maxHoursPerWeek);
        const unusedRooms = rooms.filter(r => r.usedSlots === 0);

        return {
            theorySubjects, labSubjects, faculty, rooms, wellness, wellnessByYear,
            overloadedFaculty, unusedRooms, avgWorkload, stdDev, isWorkloadImbalanced, significantUnderloaded, significantOverloaded
        };
    }, [data]);

    // Chart Scaling
    const maxHours = Math.max(...stats.faculty.map(f => f.scheduledHours), 24); // Ensure chart has some headroom
    const chartYSteps = 4;
    const yAxisTicks = Array.from({ length: Math.ceil(maxHours / chartYSteps) + 1 }, (_, i) => i * chartYSteps);

    // Helper to render wellness table
    const renderWellnessTable = (items: WellnessFaculty[]) => (
        <div className="overflow-x-auto max-h-[300px] custom-scrollbar">
            <table className="w-full text-left text-sm relative">
                <thead className="text-xs text-slate-400 uppercase border-b border-slate-100 sticky top-0 bg-white z-10">
                    <tr>
                        <th className="pb-3 font-semibold pl-2">Faculty Name</th>
                        <th className="pb-3 font-semibold">Workload</th>
                        <th className="pb-3 font-semibold text-center">Gaps</th>
                        <th className="pb-3 font-semibold text-center">Long Blocks</th>
                        <th className="pb-3 font-semibold text-right pr-2">Status</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                    {items.map(f => (
                        <tr key={f.id} className="hover:bg-slate-50 transition-colors">
                            <td className="py-3 pl-2 font-medium text-slate-700">{f.name}</td>

                            {/* Workload Column */}
                            <td className="py-3 pr-4 min-w-[120px]">
                                <div className="flex justify-between text-[10px] font-bold text-slate-500 mb-1">
                                    <span>{f.scheduledHours} hrs</span>
                                    <span>{f.maxHoursPerWeek} max</span>
                                </div>
                                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full rounded-full ${f.scheduledHours > f.maxHoursPerWeek ? 'bg-red-500' : f.utilization > 90 ? 'bg-amber-400' : 'bg-emerald-500'}`}
                                        style={{ width: `${Math.min(f.utilization, 100)}%` }}
                                    ></div>
                                </div>
                            </td>

                            {/* Gaps Column with Tooltip */}
                            <td className="py-3 text-center">
                                {f.gapEvents > 0 ? (
                                    <div className="inline-block relative group/gaps cursor-help">
                                        <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-bold">{f.gapEvents}</span>
                                        <div className="opacity-0 group-hover/gaps:opacity-100 transition-opacity absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-40 bg-slate-800 text-white text-[10px] p-2 rounded shadow-lg z-30 pointer-events-none">
                                            <div className="font-bold border-b border-slate-600 mb-1 pb-1 text-orange-200">Gap Details</div>
                                            {f.gapDetails.map((d, i) => <div key={i} className="leading-tight mb-0.5">• {d}</div>)}
                                        </div>
                                        <div className="opacity-0 group-hover/gaps:opacity-100 absolute bottom-full left-1/2 -translate-x-1/2 mb-1 w-2 h-2 bg-slate-800 rotate-45 z-20"></div>
                                    </div>
                                ) : <span className="text-slate-300">-</span>}
                            </td>

                            {/* Burnout Column with Tooltip */}
                            <td className="py-3 text-center">
                                {f.burnoutEvents > 0 ? (
                                    <div className="inline-block relative group/burnout cursor-help">
                                        <span className="px-2 py-1 bg-pink-100 text-pink-700 rounded-full text-xs font-bold">{f.burnoutEvents}</span>
                                        <div className="opacity-0 group-hover/burnout:opacity-100 transition-opacity absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-40 bg-slate-800 text-white text-[10px] p-2 rounded shadow-lg z-30 pointer-events-none">
                                            <div className="font-bold border-b border-slate-600 mb-1 pb-1 text-pink-200">Long Blocks (&gt;4h)</div>
                                            {f.burnoutDetails.map((d, i) => <div key={i} className="leading-tight mb-0.5">• {d}</div>)}
                                        </div>
                                        <div className="opacity-0 group-hover/burnout:opacity-100 absolute bottom-full left-1/2 -translate-x-1/2 mb-1 w-2 h-2 bg-slate-800 rotate-45 z-20"></div>
                                    </div>
                                ) : <span className="text-slate-300">-</span>}
                            </td>

                            {/* Status Column with Tooltip */}
                            <td className="py-3 text-right pr-2">
                                <div className="inline-block relative group/status cursor-help">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 w-fit ml-auto ${f.color}`}>
                                        <f.icon size={12} strokeWidth={2.5} />
                                        {f.status}
                                    </span>
                                    <div className="opacity-0 group-hover/status:opacity-100 transition-opacity absolute bottom-full right-0 mb-2 w-48 bg-slate-800 text-white text-[10px] p-2 rounded shadow-lg z-30 pointer-events-none text-left">
                                        <div className="font-bold border-b border-slate-600 mb-1 pb-1 text-slate-300">Analysis</div>
                                        {f.healthIssues.map((issue, i) => <div key={i} className="leading-tight mb-1 flex items-start gap-1"><span className="text-slate-500">•</span> <span>{issue}</span></div>)}
                                    </div>
                                    <div className="opacity-0 group-hover/status:opacity-100 absolute bottom-full right-4 mb-1 w-2 h-2 bg-slate-800 rotate-45 z-20"></div>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

    return (
        <div className="space-y-8 animate-in fade-in duration-500 pb-12">
            {/* Header */}
            <div className="flex justify-between items-center bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <Activity className="text-indigo-600" /> Academic Analytics Dashboard
                    </h2>
                    <p className="text-slate-500 text-sm mt-1">Real-time resource allocation and performance metrics.</p>
                </div>
                <div className="text-right">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Current Session</span>
                    <span className="text-lg font-bold text-slate-700">2025-2026 EVEN</span>
                </div>
            </div>

            {/* Academic Calendar Highlights (New Section) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <Calendar size={18} className="text-indigo-600" /> Key Academic Dates (Even 2025-26)
                    </h3>
                    <div className="space-y-3">
                        <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                            <span className="text-sm font-medium text-slate-600">Start of Classes (II Year / Sem 4)</span>
                            <span className="text-sm font-bold text-indigo-600">19 Jan 2026</span>
                        </div>
                        <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                            <span className="text-sm font-medium text-slate-600">Start of Classes (III Year / Sem 6)</span>
                            <span className="text-sm font-bold text-indigo-600">24 Nov 2025</span>
                        </div>
                        <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                            <span className="text-sm font-medium text-slate-600">CA Test 1 / Project Review 1</span>
                            <span className="text-xs font-bold bg-slate-100 px-2 py-1 rounded text-slate-600">Feb 2026</span>
                        </div>
                        <div className="flex justify-between items-center pt-1">
                            <span className="text-sm font-medium text-slate-600">Last Working Day</span>
                            <span className="text-sm font-bold text-red-500">20 May 2026</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                    <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <Clock size={18} className="text-orange-600" /> Special Schedule Days (Compensation)
                    </h3>
                    <div className="bg-orange-50 rounded-lg p-3 border border-orange-100 mb-2">
                        <p className="text-xs text-orange-800 leading-relaxed">
                            <strong>Note:</strong> The academic calendar indicates specific Saturdays that follow a different day's timetable.
                        </p>
                    </div>
                    <div className="grid grid-cols-2 gap-3 mt-3">
                        <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-center">
                            <span className="block text-xs font-bold text-slate-400 uppercase">Saturday</span>
                            <span className="block text-sm font-bold text-slate-800 mt-1">10 Jan 2026</span>
                            <span className="block text-[10px] font-medium text-indigo-600 mt-1 bg-indigo-50 rounded px-1">Follows MONDAY TT</span>
                        </div>
                        <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-center">
                            <span className="block text-xs font-bold text-slate-400 uppercase">Saturday</span>
                            <span className="block text-sm font-bold text-slate-800 mt-1">28 Feb 2026</span>
                            <span className="block text-[10px] font-medium text-orange-600 mt-1 bg-orange-50 rounded px-1">Follows TUESDAY TT</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between group hover:border-blue-300 transition-colors">
                    <div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Classes</p>
                        <p className="text-3xl font-bold text-slate-800 mt-2">{data.classGroups.length}</p>
                    </div>
                    <div className="h-12 w-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                        <GraduationCap size={24} />
                    </div>
                </div>
                <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between group hover:border-emerald-300 transition-colors">
                    <div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Faculty Count</p>
                        <p className="text-3xl font-bold text-slate-800 mt-2">{data.faculties.length}</p>
                    </div>
                    <div className="h-12 w-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
                        <Users size={24} />
                    </div>
                </div>
                <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between group hover:border-purple-300 transition-colors">
                    <div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Subjects</p>
                        <p className="text-3xl font-bold text-slate-800 mt-2">{data.subjects.length}</p>
                    </div>
                    <div className="h-12 w-12 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-600 group-hover:scale-110 transition-transform">
                        <BookOpen size={24} />
                    </div>
                </div>
                <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 flex items-center justify-between group hover:border-teal-300 transition-colors">
                    <div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Avg Load</p>
                        <p className="text-3xl font-bold text-slate-800 mt-2">{stats.avgWorkload.toFixed(1)} <span className="text-sm font-normal text-slate-400">hrs/wk</span></p>
                    </div>
                    <div className="h-12 w-12 bg-teal-50 rounded-2xl flex items-center justify-center text-teal-600 group-hover:scale-110 transition-transform">
                        <Scale size={24} />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Column */}
                <div className="lg:col-span-2 space-y-8">

                    {/* --- FACULTY WORKLOAD GRAPH --- */}
                    <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-8 overflow-hidden relative">
                        <div className="flex justify-between items-start mb-10">
                            <div>
                                <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                                    <BarChart3 size={24} className="text-indigo-600" /> Faculty Workload Distribution
                                </h3>
                                <p className="text-slate-500 text-sm mt-1">Visualizing assigned teaching hours against capacity.</p>
                            </div>

                            {/* Legend */}
                            <div className="flex items-center gap-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                                <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-gradient-to-tr from-red-500 to-red-400 shadow-sm"></div>Overloaded</div>
                                <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-gradient-to-tr from-emerald-500 to-emerald-400 shadow-sm"></div>Optimal</div>
                                <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded bg-gradient-to-tr from-indigo-300 to-indigo-200 shadow-sm"></div>Under</div>
                                <div className="flex items-center gap-1.5"><div className="w-4 h-0.5 border-t border-dashed border-indigo-400"></div>Mean</div>
                            </div>
                        </div>

                        {/* Graph Container */}
                        <div className="relative h-[320px] w-full">
                            {/* Y-Axis Grid & Labels */}
                            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none z-0 pr-4">
                                {yAxisTicks.slice().reverse().map((tick, i) => (
                                    <div key={tick} className="relative w-full border-b border-slate-100 h-0 flex items-center">
                                        <span className="absolute -left-0 -top-2.5 text-xs text-slate-400 font-medium w-6 text-right">{tick}</span>
                                    </div>
                                ))}
                            </div>

                            {/* Mean Band (Subtle Highlight Range) */}
                            <div
                                className="absolute w-full z-0 bg-indigo-50/50 border-y border-indigo-100 pointer-events-none"
                                style={{
                                    bottom: `${Math.max(0, ((stats.avgWorkload - 2) / yAxisTicks[yAxisTicks.length - 1]) * 100)}%`,
                                    height: `${(4 / yAxisTicks[yAxisTicks.length - 1]) * 100}%` // ±2 hours roughly
                                }}
                            >
                                <span className="absolute right-2 top-1 text-[9px] text-indigo-300 font-bold uppercase tracking-wider">Target Range</span>
                            </div>

                            {/* Mean Line */}
                            <div
                                className="absolute w-full border-t-2 border-indigo-400 border-dashed z-0 opacity-60 flex items-center pointer-events-none"
                                style={{ bottom: `${(stats.avgWorkload / yAxisTicks[yAxisTicks.length - 1]) * 100}%` }}
                            >
                                <div className="absolute right-0 -top-3 bg-indigo-50 text-indigo-600 text-[9px] px-1.5 py-0.5 rounded border border-indigo-100 font-bold">
                                    AVG: {stats.avgWorkload.toFixed(1)}
                                </div>
                            </div>

                            {/* X-Axis Label */}
                            <div className="absolute -left-6 bottom-1/2 -rotate-90 text-[10px] font-bold text-slate-300 tracking-[0.2em] uppercase origin-center">Hours Assigned</div>

                            {/* Scrollable Bars Area */}
                            <div className="absolute inset-0 flex items-end overflow-x-auto overflow-y-hidden pb-8 pl-8 custom-scrollbar z-10">
                                <div className="flex items-end gap-3 pr-8 min-w-full">
                                    {stats.faculty.map(f => {
                                        const maxTick = yAxisTicks[yAxisTicks.length - 1];
                                        const heightPercent = Math.min((f.scheduledHours / maxTick) * 100, 100);
                                        const capacityPercent = Math.min((f.maxHoursPerWeek / maxTick) * 100, 100);

                                        // Gradient Logic
                                        let barGradient = 'from-emerald-500 to-emerald-400'; // Default Balanced
                                        let shadowColor = 'shadow-emerald-200';

                                        if (f.scheduledHours > f.maxHoursPerWeek) {
                                            barGradient = 'from-red-500 to-red-400';
                                            shadowColor = 'shadow-red-200';
                                        } else if (f.scheduledHours > (stats.avgWorkload + stats.stdDev)) {
                                            barGradient = 'from-amber-400 to-amber-300';
                                            shadowColor = 'shadow-amber-200';
                                        } else if (f.scheduledHours < (stats.avgWorkload - stats.stdDev)) {
                                            barGradient = 'from-indigo-300 to-indigo-200';
                                            shadowColor = 'shadow-indigo-100';
                                        }

                                        return (
                                            <div key={f.id} className="flex flex-col items-center group relative w-12 flex-shrink-0">
                                                {/* Interactive Tooltip */}
                                                <div className="absolute bottom-full mb-3 opacity-0 group-hover:opacity-100 transition-all duration-200 bg-slate-800 text-white text-xs p-3 rounded-lg shadow-xl whitespace-nowrap z-50 pointer-events-none transform translate-y-2 group-hover:translate-y-0">
                                                    <div className="font-bold text-base mb-1">{f.name}</div>
                                                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[10px] text-slate-300">
                                                        <span>Assigned:</span> <span className="text-white font-mono font-bold">{f.scheduledHours} hrs</span>
                                                        <span>Capacity:</span> <span className="text-white font-mono">{f.maxHoursPerWeek} hrs</span>
                                                        <span>Utilization:</span> <span className={`font-mono font-bold ${f.utilization > 100 ? 'text-red-400' : 'text-emerald-400'}`}>{f.utilization}%</span>
                                                        <span>Vs Mean:</span> <span className="text-white font-mono">{(f.scheduledHours - stats.avgWorkload) > 0 ? '+' : ''}{(f.scheduledHours - stats.avgWorkload).toFixed(1)}</span>
                                                    </div>
                                                    <div className="absolute bottom-[-6px] left-1/2 -translate-x-1/2 w-3 h-3 bg-slate-800 rotate-45"></div>
                                                </div>

                                                {/* The Bar */}
                                                <div
                                                    className={`w-full rounded-t-lg transition-all duration-500 bg-gradient-to-t ${barGradient} hover:brightness-110 relative shadow-lg ${shadowColor}`}
                                                    style={{ height: `${heightPercent}%` }}
                                                >
                                                    {/* Capacity Marker Line (if within view) */}
                                                    {f.maxHoursPerWeek < maxTick && (
                                                        <div
                                                            className="absolute w-full border-t-2 border-white/60 border-dotted"
                                                            style={{ bottom: `${(f.maxHoursPerWeek / f.scheduledHours) * 100}%` }}
                                                        />
                                                    )}
                                                </div>

                                                {/* Label */}
                                                <div className="absolute top-full mt-3 left-1/2 -translate-x-1/2 -rotate-45 origin-top-left">
                                                    <span className={`text-[10px] font-bold whitespace-nowrap block w-32 truncate ${f.scheduledHours > f.maxHoursPerWeek ? 'text-red-600' : 'text-slate-500 group-hover:text-slate-800'}`}>
                                                        {f.name}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Wellness Tables - Grouped by Year */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                                <Heart size={20} className="text-pink-500" /> Faculty Wellness Metrics
                            </h3>
                            <div className="group relative">
                                <Info size={18} className="text-slate-400 cursor-help" />
                                <div className="hidden group-hover:block absolute right-0 top-6 w-64 bg-slate-800 text-slate-100 text-xs p-3 rounded shadow-xl z-20">
                                    <p className="font-bold mb-2 border-b border-slate-600 pb-1">Metrics Explained</p>
                                    <ul className="space-y-1">
                                        <li>• <b>Burnout:</b> &gt;4 hours continuous teaching.</li>
                                        <li>• <b>Gaps:</b> Single isolated hour gaps between classes.</li>
                                        <li>• <b>Status:</b> Derived from workload intensity and gaps.</li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        {/* Render Tables for Each Year Group */}
                        {Object.keys(stats.wellnessByYear).sort().map(year => (
                            <div key={year} className="mb-8 last:mb-0">
                                <h4 className="text-sm font-bold text-slate-600 uppercase tracking-wide mb-3 bg-slate-50 p-2 rounded border border-slate-100">
                                    Year: {year}
                                </h4>
                                {renderWellnessTable(stats.wellnessByYear[year])}
                            </div>
                        ))}
                    </div>

                </div>

                {/* Sidebar Stats */}
                <div className="space-y-8">
                    {/* Subject Mix */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                            <PieChart size={20} className="text-purple-500" /> Subject Mix
                        </h3>
                        <div className="flex items-center gap-4">
                            <div className="flex-1 bg-indigo-50 p-4 rounded-lg text-center border border-indigo-100">
                                <p className="text-2xl font-bold text-indigo-700">{stats.theorySubjects}</p>
                                <p className="text-xs font-bold text-indigo-400 uppercase">Theory</p>
                            </div>
                            <div className="flex-1 bg-pink-50 p-4 rounded-lg text-center border border-pink-100">
                                <p className="text-2xl font-bold text-pink-700">{stats.labSubjects}</p>
                                <p className="text-xs font-bold text-pink-400 uppercase">Labs</p>
                            </div>
                        </div>
                    </div>

                    {/* Room Efficiency */}
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                            <Layout size={20} className="text-orange-500" /> Room Efficiency
                        </h3>
                        <div className="space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar pr-2">
                            {stats.rooms.map(r => (
                                <div key={r.id} className="flex items-center justify-between text-sm">
                                    <span className="font-medium text-slate-600 truncate w-32" title={r.name}>{r.name}</span>
                                    <div className="flex items-center gap-3 flex-1 justify-end">
                                        <div className="w-20 h-2 bg-slate-100 rounded-full overflow-hidden">
                                            <div className="h-full bg-orange-500 rounded-full" style={{ width: `${r.utilization}%` }}></div>
                                        </div>
                                        <span className="text-xs font-bold text-slate-500 w-8 text-right">{r.utilization}%</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Alerts Panel */}
                    {(stats.overloadedFaculty.length > 0 || stats.significantUnderloaded.length > 0 || stats.unusedRooms.length > 0 || stats.isWorkloadImbalanced) && (
                        <div className="bg-red-50 rounded-xl border border-red-100 p-6">
                            <h3 className="text-sm font-bold text-red-800 mb-4 flex items-center gap-2">
                                <AlertTriangle size={16} /> Attention Needed
                            </h3>
                            <div className="space-y-3 max-h-[250px] overflow-y-auto custom-scrollbar">
                                {/* Load Imbalance Warning */}
                                {stats.isWorkloadImbalanced && (
                                    <div className="text-xs bg-white p-2 rounded border border-orange-200 shadow-sm flex flex-col gap-1 border-l-4 border-l-orange-500">
                                        <div className="flex items-center gap-2 font-bold text-orange-700">
                                            <Scale size={14} /> Workload Imbalance
                                        </div>
                                        <span className="text-slate-500">High variation in teaching hours (StdDev: {stats.stdDev.toFixed(1)}). Consider redistributing load.</span>
                                    </div>
                                )}

                                {stats.overloadedFaculty.map(f => (
                                    <div key={f.id} className="text-xs bg-white p-2 rounded border border-red-100 shadow-sm flex flex-col gap-1">
                                        <div className="flex items-center gap-2 font-bold text-red-700">
                                            <TrendingUp size={14} /> {f.name}
                                        </div>
                                        <span className="text-slate-500">Overloaded by {f.scheduledHours - f.maxHoursPerWeek} hours.</span>
                                    </div>
                                ))}
                                {stats.significantUnderloaded.map(f => (
                                    <div key={f.id} className="text-xs bg-white p-2 rounded border border-indigo-100 shadow-sm flex flex-col gap-1">
                                        <div className="flex items-center gap-2 font-bold text-indigo-700">
                                            <Coffee size={14} /> {f.name}
                                        </div>
                                        <span className="text-slate-500">Underutilized ({f.scheduledHours} hrs vs Avg {stats.avgWorkload.toFixed(1)}).</span>
                                    </div>
                                ))}
                                {stats.unusedRooms.map(r => (
                                    <div key={r.id} className="text-xs bg-white p-2 rounded border border-orange-100 shadow-sm flex flex-col gap-1">
                                        <div className="flex items-center gap-2 font-bold text-orange-700">
                                            <Layout size={14} /> Room {r.name}
                                        </div>
                                        <span className="text-slate-500">Currently unused in schedule.</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
