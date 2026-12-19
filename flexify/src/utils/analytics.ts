import { GroupedWorkout, WeightUnit, WorkoutSessionRow } from "@/types/models";

export function toLocalDateKey(isoOrDate: string | Date): string {
  const d = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function rowVolume(row: WorkoutSessionRow): number {
  if (Array.isArray(row.set_details) && row.set_details.length > 0) {
    return row.set_details.reduce((sum, s) => {
      if (!s.completed) return sum;
      return sum + (Number(s.weight) || 0) * (Number(s.reps) || 0);
    }, 0);
  }
  return (Number(row.sets) || 0) * (Number(row.reps) || 0) * (Number(row.weight) || 0);
}

export function rowCompletedSets(row: WorkoutSessionRow): number {
  if (Array.isArray(row.set_details) && row.set_details.length > 0) {
    return row.set_details.filter((s) => s.completed).length;
  }
  return Number(row.sets) || 0;
}

export function groupWorkoutSessions(rows: WorkoutSessionRow[]): GroupedWorkout[] {
  const map = new Map<string, GroupedWorkout>();

  for (const row of rows) {
    const dateKey = toLocalDateKey(row.date || row.start_time);
    const groupId = row.workout_group_id || `${dateKey}__${row.routine_plans_id ?? "quick"}`;
    const vol = rowVolume(row);
    const sets = rowCompletedSets(row);

    const existing = map.get(groupId);
    if (existing) {
      existing.exercises.push(row);
      existing.totalVolume += vol;
      existing.totalSets += sets;
      if (row.duration_seconds > existing.durationSeconds) {
        existing.durationSeconds = row.duration_seconds;
      }
      if (!existing.routineName && row.routine_name) {
        existing.routineName = row.routine_name;
      }
    } else {
      map.set(groupId, {
        groupId,
        routineId: row.routine_plans_id,
        routineName: row.routine_name || "Workout Session",
        date: row.date || row.start_time,
        dateKey,
        durationSeconds: Number(row.duration_seconds) || 0,
        totalVolume: vol,
        totalSets: sets,
        exercises: [row],
      });
    }
  }

  return Array.from(map.values()).sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

export function getStartOfWeek(date = new Date()): Date {
  const d = new Date(date);
  const day = d.getDay(); // 0 = Sun
  const diff = (day === 0 ? -6 : 1) - day; // Monday start
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function computeWeeklyStats(workouts: GroupedWorkout[]) {
  const weekStart = getStartOfWeek(new Date());
  const thisWeek = workouts.filter((w) => new Date(w.date) >= weekStart);
  const volume = thisWeek.reduce((acc, w) => acc + w.totalVolume, 0);
  const durationSeconds = thisWeek.reduce((acc, w) => acc + w.durationSeconds, 0);
  return {
    count: thisWeek.length,
    volume,
    durationMinutes: Math.round(durationSeconds / 60),
  };
}

export function computeDayStreak(workouts: GroupedWorkout[]): {
  currentStreak: number;
  bestStreak: number;
} {
  const uniqueDates = Array.from(new Set(workouts.map((w) => w.dateKey))).sort();
  if (uniqueDates.length === 0) return { currentStreak: 0, bestStreak: 0 };

  let best = 1;
  let run = 1;

  for (let i = 1; i < uniqueDates.length; i++) {
    const prev = new Date(`${uniqueDates[i - 1]}T00:00:00`);
    const curr = new Date(`${uniqueDates[i]}T00:00:00`);
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / 86400000);
    if (diffDays === 1) {
      run++;
      best = Math.max(best, run);
    } else {
      run = 1;
    }
  }

  const todayKey = toLocalDateKey(new Date());
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = toLocalDateKey(yesterday);

  const lastDate = uniqueDates[uniqueDates.length - 1];
  if (lastDate !== todayKey && lastDate !== yesterdayKey) {
    return { currentStreak: 0, bestStreak: best };
  }

  let current = 1;
  for (let i = uniqueDates.length - 2; i >= 0; i--) {
    const curr = new Date(`${uniqueDates[i + 1]}T00:00:00`);
    const prev = new Date(`${uniqueDates[i]}T00:00:00`);
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / 86400000);
    if (diffDays === 1) current++;
    else break;
  }

  return { currentStreak: current, bestStreak: Math.max(best, current) };
}

export interface WeeklyBarPoint {
  label: string;
  workouts: number;
  volume: number;
}

export function computeWeeklyBars(workouts: GroupedWorkout[], weeks = 8): WeeklyBarPoint[] {
  const currentMonday = getStartOfWeek(new Date());
  const buckets: WeeklyBarPoint[] = [];

  for (let i = weeks - 1; i >= 0; i--) {
    const start = new Date(currentMonday);
    start.setDate(start.getDate() - i * 7);
    const end = new Date(start);
    end.setDate(end.getDate() + 7);

    const inWeek = workouts.filter((w) => {
      const t = new Date(w.date).getTime();
      return t >= start.getTime() && t < end.getTime();
    });

    const label = `${start.getMonth() + 1}/${start.getDate()}`;
    buckets.push({
      label,
      workouts: inWeek.length,
      volume: Math.round(inWeek.reduce((s, w) => s + w.totalVolume, 0)),
    });
  }

  return buckets;
}

export interface MuscleSplitItem {
  muscle: string;
  sets: number;
  percentage: number;
}

export function computeMuscleSplit(rows: WorkoutSessionRow[], days = 30): MuscleSplitItem[] {
  const cutoff = Date.now() - days * 86400000;
  const recent = rows.filter((r) => new Date(r.date || r.start_time).getTime() >= cutoff);

  const counts = new Map<string, number>();
  let totalSets = 0;

  for (const row of recent) {
    const key = (row.body_part || "Other").trim().toLowerCase();
    const sets = Math.max(1, rowCompletedSets(row));
    counts.set(key, (counts.get(key) ?? 0) + sets);
    totalSets += sets;
  }

  if (totalSets === 0) return [];

  return Array.from(counts.entries())
    .map(([muscle, sets]) => ({
      muscle: muscle.charAt(0).toUpperCase() + muscle.slice(1),
      sets,
      percentage: Math.round((sets / totalSets) * 100),
    }))
    .sort((a, b) => b.sets - a.sets)
    .slice(0, 6);
}

export interface PersonalRecord {
  exerciseName: string;
  maxWeight: number;
  bestReps: number;
  estimated1RM: number;
  timesLogged: number;
  lastDate: string;
}

export function computePersonalRecords(rows: WorkoutSessionRow[]): PersonalRecord[] {
  const map = new Map<string, PersonalRecord>();

  for (const row of rows) {
    const name = (row.name || "").trim();
    if (!name) continue;
    const key = name.toLowerCase();

    let bestWeight = Number(row.weight) || 0;
    let bestReps = Number(row.reps) || 0;
    let best1RM = bestWeight > 0 ? Math.round(bestWeight * (1 + bestReps / 30)) : 0;

    if (Array.isArray(row.set_details) && row.set_details.length > 0) {
      for (const s of row.set_details) {
        if (!s.completed) continue;
        const w = Number(s.weight) || 0;
        const r = Number(s.reps) || 0;
        const e1rm = w > 0 ? Math.round(w * (1 + r / 30)) : 0;
        if (w > bestWeight) {
          bestWeight = w;
          bestReps = r;
        }
        if (e1rm > best1RM) {
          best1RM = e1rm;
        }
      }
    }

    const existing = map.get(key);
    if (!existing) {
      map.set(key, {
        exerciseName: name,
        maxWeight: bestWeight,
        bestReps,
        estimated1RM: best1RM,
        timesLogged: 1,
        lastDate: row.date || row.start_time,
      });
    } else {
      existing.timesLogged += 1;
      if (bestWeight > existing.maxWeight) {
        existing.maxWeight = bestWeight;
        existing.bestReps = bestReps;
      }
      if (best1RM > existing.estimated1RM) {
        existing.estimated1RM = best1RM;
      }
      if (new Date(row.date).getTime() > new Date(existing.lastDate).getTime()) {
        existing.lastDate = row.date;
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => b.estimated1RM - a.estimated1RM || b.timesLogged - a.timesLogged);
}

export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function formatVolume(volume: number, unit: WeightUnit): string {
  if (volume >= 1000) {
    return `${(volume / 1000).toFixed(1)}k ${unit}`;
  }
  return `${Math.round(volume).toLocaleString()} ${unit}`;
}
