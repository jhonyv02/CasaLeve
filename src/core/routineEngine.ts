import type {
  CleaningTask,
  DayOfWeek,
  ResidenceConfig,
  Room,
  RoomType,
} from './types';

export const ORDERED_DAYS: DayOfWeek[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export function getDayOfWeekFromDate(dateStr: string): DayOfWeek {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1, 12, 0, 0));
  const jsDay = dt.getUTCDay(); // 0=Sun..6=Sat
  const map: DayOfWeek[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  return map[jsDay];
}

export function getDateOffset(baseDateStr: string, offsetDays: number): string {
  const [y, m, d] = baseDateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1, 12, 0, 0));
  dt.setUTCDate(dt.getUTCDate() + offsetDays);
  return dt.toISOString().slice(0, 10);
}

export function getActiveDays(restDays: DayOfWeek[]): DayOfWeek[] {
  const active = ORDERED_DAYS.filter((d) => !restDays.includes(d));
  return active.length > 0 ? active : ['mon'];
}

export function generatePersonalizedRoutine(
  config: ResidenceConfig,
  todayStr: string
): { rooms: Room[]; tasks: CleaningTask[] } {
  const activeDays = getActiveDays(config.restDays);
  const baseRoomTypes: RoomType[] = ['kitchen', 'bathroom', 'bedroom', 'living_room', 'laundry'];
  for (const extra of config.extraRooms) {
    if (!baseRoomTypes.includes(extra)) baseRoomTypes.push(extra);
  }

  const roomMeta: Record<RoomType, { icon: string; accent: 'sage' | 'peach'; baseMin: number }> = {
    kitchen: { icon: 'pot', accent: 'sage', baseMin: 15 },
    bathroom: { icon: 'bath', accent: 'peach', baseMin: 12 },
    bedroom: { icon: 'bed', accent: 'peach', baseMin: 10 },
    living_room: { icon: 'sofa', accent: 'peach', baseMin: 12 },
    laundry: { icon: 'washer', accent: 'sage', baseMin: 15 },
    office: { icon: 'desk', accent: 'sage', baseMin: 10 },
    garage: { icon: 'garage', accent: 'peach', baseMin: 20 },
    outdoor: { icon: 'plant', accent: 'sage', baseMin: 15 },
    custom: { icon: 'home', accent: 'sage', baseMin: 10 },
  };

  const rooms: Room[] = baseRoomTypes.map((type, idx) => ({
    id: `room-${type}`,
    type,
    nameKey: `room.${type}`,
    icon: roomMeta[type].icon,
    accent: idx % 2 === 0 ? 'sage' : 'peach',
    estimatedMinutes: roomMeta[type].baseMin + (config.hardRooms.includes(type) ? 5 : 0),
  }));

  // Candidate task templates derived via rule-based engine (zero LLM calls)
  const templates: Array<{
    id: string;
    roomId: string;
    titleKey: string;
    frequency: CleaningTask['frequency'];
    recurrence: CleaningTask['recurrence'];
    priority: CleaningTask['priority'];
    minutes: number;
    iconType: CleaningTask['iconType'];
    condition?: boolean;
  }> = [
    {
      id: 't-make-beds',
      roomId: 'room-bedroom',
      titleKey: 'task.make_beds',
      frequency: 'daily',
      recurrence: 'daily',
      priority: 'high',
      minutes: 4,
      iconType: 'bed',
    },
    {
      id: 't-clean-sink',
      roomId: 'room-kitchen',
      titleKey: 'task.clean_sink',
      frequency: 'daily',
      recurrence: 'daily',
      priority: 'high',
      minutes: 5,
      iconType: 'sink',
    },
    {
      id: 't-tidy-counter',
      roomId: 'room-kitchen',
      titleKey: 'task.tidy_counter',
      frequency: 'daily',
      recurrence: 'daily',
      priority: 'medium',
      minutes: 5,
      iconType: 'jars',
    },
    {
      id: 't-sweep-kitchen',
      roomId: 'room-kitchen',
      titleKey: 'task.sweep_kitchen',
      frequency: 'weekly',
      recurrence: 'weekly',
      priority: config.hasPets ? 'high' : 'medium',
      minutes: config.hasPets ? 8 : 6,
      iconType: 'broom',
    },
    {
      id: 't-check-fridge',
      roomId: 'room-kitchen',
      titleKey: 'task.check_fridge',
      frequency: 'weekly',
      recurrence: 'weekly',
      priority: 'low',
      minutes: 6,
      iconType: 'fridge',
    },
    {
      id: 't-clean-microwave',
      roomId: 'room-kitchen',
      titleKey: 'task.clean_microwave',
      frequency: 'weekly',
      recurrence: 'weekly',
      priority: 'low',
      minutes: 5,
      iconType: 'microwave',
    },
    {
      id: 't-take-out-trash',
      roomId: 'room-kitchen',
      titleKey: 'task.take_out_trash',
      frequency: 'daily',
      recurrence: 'daily',
      priority: 'high',
      minutes: 4,
      iconType: 'trash',
    },
    {
      id: 't-organize-pantry',
      roomId: 'room-kitchen',
      titleKey: 'task.organize_pantry',
      frequency: 'organization',
      recurrence: 'biweekly',
      priority: 'low',
      minutes: 10,
      iconType: 'jars',
    },
    {
      id: 't-wipe-bath-sink',
      roomId: 'room-bathroom',
      titleKey: 'task.wipe_bathroom_sink',
      frequency: 'weekly',
      recurrence: 'weekly',
      priority: 'high',
      minutes: 6,
      iconType: 'bath',
    },
    {
      id: 't-clean-toilet',
      roomId: 'room-bathroom',
      titleKey: 'task.clean_toilet',
      frequency: 'weekly',
      recurrence: 'weekly',
      priority: 'high',
      minutes: 6,
      iconType: 'bath',
    },
    {
      id: 't-scrub-shower',
      roomId: 'room-bathroom',
      titleKey: 'task.scrub_shower',
      frequency: 'deep',
      recurrence: 'biweekly',
      priority: 'medium',
      minutes: 12,
      iconType: 'bath',
    },
    {
      id: 't-tidy-living',
      roomId: 'room-living_room',
      titleKey: 'task.tidy_living_room',
      frequency: 'daily',
      recurrence: 'daily',
      priority: config.hasChildren ? 'high' : 'medium',
      minutes: 5,
      iconType: 'sofa',
    },
    {
      id: 't-vacuum-living',
      roomId: 'room-living_room',
      titleKey: 'task.vacuum_living',
      frequency: 'weekly',
      recurrence: 'weekly',
      priority: config.hasPets ? 'high' : 'medium',
      minutes: config.hasPets ? 12 : 10,
      iconType: 'sofa',
    },
    {
      id: 't-air-bedroom',
      roomId: 'room-bedroom',
      titleKey: 'task.air_bedroom',
      frequency: 'daily',
      recurrence: 'daily',
      priority: 'low',
      minutes: 3,
      iconType: 'bed',
    },
    {
      id: 't-organize-wardrobe',
      roomId: 'room-bedroom',
      titleKey: 'task.organize_wardrobe',
      frequency: 'organization',
      recurrence: 'monthly',
      priority: 'low',
      minutes: 15,
      iconType: 'bed',
    },
    {
      id: 't-wash-clothes',
      roomId: 'room-laundry',
      titleKey: 'task.wash_clothes',
      frequency: 'weekly',
      recurrence: 'weekly',
      priority: config.householdSize >= 3 ? 'high' : 'medium',
      minutes: 10,
      iconType: 'washer',
    },
    {
      id: 't-fold-laundry',
      roomId: 'room-laundry',
      titleKey: 'task.fold_laundry',
      frequency: 'weekly',
      recurrence: 'weekly',
      priority: 'medium',
      minutes: 10,
      iconType: 'washer',
    },
  ];

  if (config.extraRooms.includes('office')) {
    templates.push({
      id: 't-wipe-desk',
      roomId: 'room-office',
      titleKey: 'task.wipe_desk',
      frequency: 'weekly',
      recurrence: 'weekly',
      priority: 'medium',
      minutes: 7,
      iconType: 'desk',
    });
  }
  if (config.extraRooms.includes('outdoor')) {
    templates.push({
      id: 't-sweep-outdoor',
      roomId: 'room-outdoor',
      titleKey: 'task.sweep_outdoor',
      frequency: 'weekly',
      recurrence: 'weekly',
      priority: 'low',
      minutes: 10,
      iconType: 'plant',
    });
  }
  if (config.extraRooms.includes('garage')) {
    templates.push({
      id: 't-garage-sweep',
      roomId: 'room-garage',
      titleKey: 'task.garage_sweep',
      frequency: 'deep',
      recurrence: 'monthly',
      priority: 'low',
      minutes: 15,
      iconType: 'broom',
    });
  }

  // Distribute tasks across upcoming 7 days respecting restDays & dailyMinutes budget
  const dayLoads: Record<string, number> = {};
  const candidateDates: string[] = [];
  for (let i = 0; i < 14; i++) {
    const dt = getDateOffset(todayStr, i);
    const dow = getDayOfWeekFromDate(dt);
    if (activeDays.includes(dow)) {
      candidateDates.push(dt);
      dayLoads[dt] = 0;
    }
  }
  if (candidateDates.length === 0) {
    candidateDates.push(todayStr);
    dayLoads[todayStr] = 0;
  }

  const tasks: CleaningTask[] = [];
  // Prioritize hard rooms & daily habits first
  const sorted = [...templates].sort((a, b) => {
    const aHard = config.hardRooms.some((r) => `room-${r}` === a.roomId) ? 1 : 0;
    const bHard = config.hardRooms.some((r) => `room-${r}` === b.roomId) ? 1 : 0;
    if (a.frequency === 'daily' && b.frequency !== 'daily') return -1;
    if (b.frequency === 'daily' && a.frequency !== 'daily') return 1;
    return bHard - aHard;
  });

  for (const tpl of sorted) {
    // Pick earliest active date with capacity, or fallback to least-loaded day
    let chosenDate = candidateDates[0];
    const fits = candidateDates.find(
      (dt) => dayLoads[dt] + tpl.minutes <= config.dailyMinutes
    );
    if (fits) {
      chosenDate = fits;
    } else {
      chosenDate = candidateDates.reduce((best, dt) =>
        dayLoads[dt] < dayLoads[best] ? dt : best
      );
    }
    dayLoads[chosenDate] = (dayLoads[chosenDate] || 0) + tpl.minutes;

    tasks.push({
      id: tpl.id,
      roomId: tpl.roomId,
      titleKey: tpl.titleKey,
      frequency: tpl.frequency,
      recurrence: tpl.recurrence,
      priority: tpl.priority,
      estimatedMinutes: tpl.minutes,
      scheduledDate: chosenDate,
      scheduledDay: getDayOfWeekFromDate(chosenDate),
      completedDates: [],
      iconType: tpl.iconType,
    });
  }

  return { rooms, tasks };
}

export function isTaskCompletedOnDate(task: CleaningTask, dateStr: string): boolean {
  return task.completedDates.includes(dateStr);
}

export function calculateEstimatedRemainingMinutes(
  tasks: CleaningTask[],
  dateStr: string
): number {
  return tasks
    .filter((t) => t.scheduledDate === dateStr && !t.completedDates.includes(dateStr))
    .reduce((sum, t) => sum + t.estimatedMinutes, 0);
}

/**
 * Smart overdue redistribution: never piles all overdue tasks onto tomorrow.
 * Spreads them across upcoming active (non-rest) days without exceeding dailyMinutes.
 */
export function redistributeOverdueTasks(
  tasks: CleaningTask[],
  todayStr: string,
  dailyMinutes: number,
  restDays: DayOfWeek[]
): CleaningTask[] {
  const activeDays = getActiveDays(restDays);
  const upcomingDates: string[] = [];
  for (let i = 0; i < 21; i++) {
    const dt = getDateOffset(todayStr, i);
    if (activeDays.includes(getDayOfWeekFromDate(dt))) {
      upcomingDates.push(dt);
    }
  }
  if (upcomingDates.length === 0) upcomingDates.push(todayStr);

  const dayLoads: Record<string, number> = {};
  for (const dt of upcomingDates) dayLoads[dt] = 0;

  // Count existing on-time / future tasks
  for (const task of tasks) {
    if (task.scheduledDate >= todayStr && !task.completedDates.includes(task.scheduledDate)) {
      dayLoads[task.scheduledDate] = (dayLoads[task.scheduledDate] || 0) + task.estimatedMinutes;
    }
  }

  return tasks.map((task) => {
    const isOverdue =
      task.scheduledDate < todayStr && !task.completedDates.includes(task.scheduledDate);
    if (!isOverdue) return task;

    const targetDate =
      upcomingDates.find((dt) => (dayLoads[dt] || 0) + task.estimatedMinutes <= dailyMinutes) ||
      upcomingDates[upcomingDates.length - 1];

    dayLoads[targetDate] = (dayLoads[targetDate] || 0) + task.estimatedMinutes;

    return {
      ...task,
      scheduledDate: targetDate,
      scheduledDay: getDayOfWeekFromDate(targetDate),
    };
  });
}
