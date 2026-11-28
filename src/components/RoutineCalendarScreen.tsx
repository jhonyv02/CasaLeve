import React, {useMemo, useState} from 'react';
import {
  Calendar as CalendarIcon,
  Check,
  ChevronRight,
  Coffee,
  Edit3,
  Plus,
  RefreshCw,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import {
  CHALLENGE_MISSION_XP,
  getTodayChallengeMissionsForRoutine,
} from '../core/challenges';
import {t} from '../core/i18n';
import {
  getDateOffset,
  getDayOfWeekFromDate,
  isTaskCompletedOnDate,
} from '../core/routineEngine';
import type {
  AppState,
  CleaningTask,
  DayOfWeek,
  MarketSlug,
  Room,
  ScreenId,
  TaskFrequency,
  TaskPriority,
  TaskRecurrence,
} from '../core/types';
import {AccentDashes, CasaLeveMark, TaskLineArtIcon} from './CasaLeveLogo';
import {HeroBanner} from './HeroBanner';

interface RoutineCalendarScreenProps {
  market: MarketSlug;
  todayStr: string;
  rooms: Room[];
  tasks: CleaningTask[];
  appStateForChallengeSync: AppState;
  dailyMinutesBudget: number;
  restDays: DayOfWeek[];
  restModeToday: boolean;
  onToggleTask: (taskId: string, dateStr?: string) => void;
  onToggleChallengeMission: (participationId: string, missionOriginalId: string) => void;
  onAddTask: (task: Omit<CleaningTask, 'id' | 'completedDates'>) => void;
  onUpdateTask: (task: CleaningTask) => void;
  onDeleteTask: (taskId: string) => void;
  onToggleRestMode: () => void;
  onReorganizeOverdue: () => void;
  onNavigate: (screen: ScreenId) => void;
}

type CalendarViewMode = 'daily' | 'weekly' | 'monthly' | 'annual';

export const RoutineCalendarScreen: React.FC<RoutineCalendarScreenProps> = ({
  market,
  todayStr,
  rooms,
  tasks,
  appStateForChallengeSync,
  dailyMinutesBudget,
  restDays,
  restModeToday,
  onToggleTask,
  onToggleChallengeMission,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onToggleRestMode,
  onReorganizeOverdue,
  onNavigate,
}) => {
  const [viewMode, setViewMode] = useState<CalendarViewMode>('weekly');
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [reorganizedBanner, setReorganizedBanner] = useState(false);

  const todayChallengeSummary = useMemo(
    () => getTodayChallengeMissionsForRoutine(appStateForChallengeSync, todayStr),
    [appStateForChallengeSync, todayStr]
  );

  // Task Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<CleaningTask | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formRoomId, setFormRoomId] = useState(rooms[0]?.id || 'room-kitchen');
  const [formDate, setFormDate] = useState(todayStr);
  const [formMinutes, setFormMinutes] = useState(10);
  const [formFrequency, setFormFrequency] = useState<TaskFrequency>('daily');
  const [formRecurrence, setFormRecurrence] = useState<TaskRecurrence>('weekly');
  const [formPriority, setFormPriority] = useState<TaskPriority>('medium');
  const [formReminder, setFormReminder] = useState('09:00');

  const weekDates = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const iso = getDateOffset(todayStr, i);
      const dow = getDayOfWeekFromDate(iso);
      const dayNum = iso.split('-')[2];
      return { iso, dow, dayNum };
    });
  }, [todayStr]);

  const selectedDayTasks = tasks.filter((tk) => tk.scheduledDate === selectedDate);
  const selectedDone = selectedDayTasks.filter((tk) =>
    isTaskCompletedOnDate(tk, selectedDate)
  ).length;
  const selectedPct =
    selectedDayTasks.length > 0
      ? Math.round((selectedDone / selectedDayTasks.length) * 100)
      : 0;

  const overdueCount = tasks.filter(
    (tk) => tk.scheduledDate < todayStr && !tk.completedDates.includes(tk.scheduledDate)
  ).length;

  const openCreateModal = () => {
    setEditingTask(null);
    setFormTitle('');
    setFormRoomId(rooms[0]?.id || 'room-kitchen');
    setFormDate(selectedDate);
    setFormMinutes(10);
    setFormFrequency('daily');
    setFormRecurrence('weekly');
    setFormPriority('medium');
    setFormReminder('09:00');
    setModalOpen(true);
  };

  const openEditModal = (task: CleaningTask) => {
    setEditingTask(task);
    setFormTitle(task.titleKey ? t(market, task.titleKey) : task.customTitle || '');
    setFormRoomId(task.roomId);
    setFormDate(task.scheduledDate);
    setFormMinutes(task.estimatedMinutes);
    setFormFrequency(task.frequency);
    setFormRecurrence(task.recurrence);
    setFormPriority(task.priority);
    setFormReminder(task.reminderTime || '09:00');
    setModalOpen(true);
  };

  const handleSaveTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    if (editingTask) {
      onUpdateTask({
        ...editingTask,
        titleKey: undefined,
        customTitle: formTitle.trim(),
        roomId: formRoomId,
        scheduledDate: formDate,
        scheduledDay: getDayOfWeekFromDate(formDate),
        estimatedMinutes: formMinutes,
        frequency: formFrequency,
        recurrence: formRecurrence,
        priority: formPriority,
        reminderTime: formReminder,
      });
    } else {
      onAddTask({
        roomId: formRoomId,
        customTitle: formTitle.trim(),
        frequency: formFrequency,
        recurrence: formRecurrence,
        priority: formPriority,
        estimatedMinutes: formMinutes,
        scheduledDate: formDate,
        scheduledDay: getDayOfWeekFromDate(formDate),
        reminderTime: formReminder,
        iconType: 'jars',
      });
    }
    setModalOpen(false);
  };

  const monthDays = useMemo(() => Array.from({ length: 30 }, (_, i) => i + 1), []);
  const annualMonths = [
    'Jan · Despensa',
    'Fev · Escritório',
    'Mar · Área externa',
    'Abr · Guarda-roupa',
    'Mai · Cortinas',
    'Jun · Colchões',
    'Jul · Armários cozinha',
    'Ago · Livros e papéis',
    'Set · Garagem',
    'Out · Vidros',
    'Nov · Estofados',
    'Dez · Casa pronta',
  ];

  const selectedDow = getDayOfWeekFromDate(selectedDate);

  return (
    <div className="space-y-4">
      <HeroBanner
        title={
          <span className="inline-flex items-center gap-2">
            {t(market, 'routine.title')}
            <CalendarIcon className="w-6 h-6 text-[#D98A4E]" />
          </span>
        }
        subtitle={t(market, 'routine.subtitle')}
        rightSlot={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('rooms')}
              className="px-3.5 py-2 rounded-full bg-[#FFFDF9] border border-[#E8DFD1] text-xs font-bold text-[#243924] hover:bg-[#E7EFE0]"
            >
              {t(market, 'nav.rooms')}
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#4E6E35] text-white text-xs font-bold shadow-xs hover:bg-[#3F5B29]"
            >
              <Plus className="w-4 h-4" />
              <span>{t(market, 'routine.newTask')}</span>
            </button>
          </div>
        }
      />

      {/* Segmented View Switcher matching Image 9 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center bg-[#FFFDF9] border border-[#E8DFD1] rounded-full p-1 gap-1">
          {(['daily', 'weekly', 'monthly', 'annual'] as CalendarViewMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setViewMode(mode)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors whitespace-nowrap ${
                viewMode === mode
                  ? 'bg-[#4E6E35] text-white'
                  : 'text-[#556352] hover:text-[#243924]'
              }`}
            >
              {t(market, `routine.${mode}`)}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onToggleRestMode}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-bold transition-colors ${
              restModeToday
                ? 'bg-[#FBEAD6] border-[#D98A4E] text-[#7D4418]'
                : 'bg-[#FFFDF9] border-[#E8DFD1] text-[#556352]'
            }`}
          >
            <Coffee className="w-3.5 h-3.5" />
            <span>
              {restModeToday ? t(market, 'routine.restModeActive') : t(market, 'routine.restMode')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onReorganizeOverdue();
              setReorganizedBanner(true);
              setTimeout(() => setReorganizedBanner(false), 4000);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#E7EFE0] border border-[#DCE6D2] text-xs font-bold text-[#243924] hover:bg-[#DCE8CE]"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#4E6E35]" />
            <span>
              {t(market, 'routine.reorganizeOverdue')}
              {overdueCount > 0 ? ` (${overdueCount})` : ''}
            </span>
          </button>
        </div>
      </div>

      {reorganizedBanner && (
        <div className="rounded-2xl bg-[#E7EFE0] border border-[#4E6E35]/30 px-4 py-2.5 text-xs font-bold text-[#243924]">
          {t(market, 'routine.reorganizedToast', { min: dailyMinutesBudget })}
        </div>
      )}

      {/* Weekly 7-Day Pill Strip matching Image 9 */}
      {(viewMode === 'weekly' || viewMode === 'daily') && (
        <>
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5 bg-[#FFFDF9] border border-[#E8DFD1] rounded-3xl p-2.5">
            {weekDates.map((d) => {
              const isSelected = d.iso === selectedDate;
              const dayTasks = tasks.filter((tk) => tk.scheduledDate === d.iso);
              const allDone =
                dayTasks.length > 0 &&
                dayTasks.every((tk) => isTaskCompletedOnDate(tk, d.iso));
              const isRest = restDays.includes(d.dow);
              return (
                <button
                  key={d.iso}
                  type="button"
                  onClick={() => setSelectedDate(d.iso)}
                  className={`flex flex-col items-center justify-center py-2.5 rounded-2xl transition-colors min-h-[68px] ${
                    isSelected
                      ? 'bg-[#4E6E35] text-white shadow-xs'
                      : 'hover:bg-[#FAF5ED] text-[#243924]'
                  }`}
                >
                  <span
                    className={`text-[11px] font-bold ${
                      isSelected ? 'text-white/90' : 'text-[#6B7666]'
                    }`}
                  >
                    {t(market, `day.${d.dow}`)}
                  </span>
                  <span className="font-display text-base font-extrabold tabular-nums mt-0.5">
                    {d.dayNum}
                  </span>
                  <span className="mt-1 h-4 flex items-center justify-center">
                    {allDone ? (
                      <span
                        className={`w-4 h-4 rounded-full flex items-center justify-center ${
                          isSelected ? 'bg-white text-[#4E6E35]' : 'bg-[#5D803E] text-white'
                        }`}
                      >
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    ) : isRest ? (
                      <Coffee className="w-3 h-3 opacity-60" />
                    ) : (
                      <span
                        className={`w-2 h-2 rounded-full ${
                          isSelected ? 'bg-white/70' : 'bg-[#D6D0C4]'
                        }`}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Motivational Sage Banner matching Image 9 */}
          <div className="rounded-2xl bg-[#E7EFE0] px-4 py-2.5 flex items-center justify-center gap-2.5">
            <CasaLeveMark className="w-6 h-6 shrink-0" />
            <span className="font-display text-sm font-extrabold text-[#243924]">
              {t(market, 'routine.subtitle')}
            </span>
            <AccentDashes className="w-4 h-4 shrink-0" />
          </div>

          {/* Focused Day Routine Card matching Image 9 */}
          <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 shadow-xs space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-14 rounded-2xl bg-[#DCE8CE] flex flex-col items-center justify-center shrink-0">
                  <span className="text-[11px] font-bold text-[#4A5847]">
                    {t(market, `day.${selectedDow}`)}
                  </span>
                  <span className="font-display text-xl font-extrabold text-[#243924] tabular-nums leading-none mt-0.5">
                    {selectedDate.split('-')[2]}
                  </span>
                </div>
                <div>
                  <h2 className="font-display text-lg font-extrabold text-[#243924]">
                    {t(market, 'routine.dayFocus', { day: t(market, `day.${selectedDow}`) })}
                  </h2>
                  <p className="text-xs text-[#6B7666]">
                    {t(market, 'routine.focusPrefix')} {rooms[0]?.nameKey ? t(market, rooms[0].nameKey) : 'Casa'} · Orçamento {dailyMinutesBudget} min
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-display text-lg font-extrabold text-[#243924] tabular-nums">
                  {selectedPct}%
                </span>
                <AccentDashes className="w-4 h-4" />
              </div>
            </div>

            <div className="h-2.5 rounded-full bg-[#E5EAD8] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#5D803E] transition-all duration-300"
                style={{ width: `${selectedPct}%` }}
              />
            </div>

            {selectedDayTasks.length === 0 ? (
              <p className="text-sm text-[#6B7666] py-4 text-center">
                {t(market, 'routine.noTasksDay')}
              </p>
            ) : (
              <div className="divide-y divide-[#EFE7DA]">
                {selectedDayTasks.map((task) => {
                  const done = isTaskCompletedOnDate(task, selectedDate);
                  const title = task.titleKey
                    ? t(market, task.titleKey)
                    : task.customTitle || 'Tarefa';
                  return (
                    <div
                      key={task.id}
                      className="py-3 flex items-center justify-between gap-2"
                    >
                      <button
                        type="button"
                        disabled={selectedDate !== todayStr}
                        onClick={() => onToggleTask(task.id, selectedDate)}
                        className="flex items-center gap-3 text-left flex-1 min-w-0 min-h-[44px]"
                      >
                        <span
                          className={`w-6 h-6 rounded-lg flex items-center justify-center border shrink-0 transition-colors ${
                            done
                              ? 'bg-[#5D803E] border-[#5D803E] text-white rounded-full'
                              : 'bg-[#FAF5ED] border-[#BFC8B6] text-transparent'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-bold truncate ${
                              done ? 'text-[#556352] line-through' : 'text-[#243924]'
                            }`}
                          >
                            {title}
                          </p>
                          <p className="text-[11px] text-[#8A9284] tabular-nums">
                            {task.estimatedMinutes} min · {task.recurrence}
                            {task.reminderTime ? ` · ${task.reminderTime}` : ''}
                          </p>
                        </div>
                      </button>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <TaskLineArtIcon type={task.iconType} className="w-5 h-5 text-[#6D815C] mr-1" />
                        <button
                          type="button"
                          onClick={() => openEditModal(task)}
                          aria-label={`Editar ${title}`}
                          className="w-8 h-8 rounded-xl hover:bg-[#FAF5ED] flex items-center justify-center text-[#6B7666]"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTask(task.id)}
                          aria-label={`Excluir ${title}`}
                          className="w-8 h-8 rounded-xl hover:bg-[#FBEAD6] flex items-center justify-center text-[#9B5422]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Integrated Challenge Missions for Today */}
          {selectedDate === todayStr && todayChallengeSummary.items.length > 0 && (
            <div className="rounded-3xl bg-[#FBEAD6]/70 border border-[#EED6BA] p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-[#D98A4E]" />
                  <h3 className="font-display text-base font-extrabold text-[#243924]">
                    {t(market, 'challenges.routineSectionTitle')}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('challenges')}
                  className="text-xs font-extrabold text-[#4E6E35] hover:underline"
                >
                  {t(market, 'nav.challenges')} →
                </button>
              </div>

              {!todayChallengeSummary.withinDailyBudget && (
                <div className="rounded-2xl bg-[#FFFDF9] border border-[#EED3B3] px-3.5 py-2 text-xs font-semibold text-[#6F4119]">
                  {t(market, 'challenges.routineOverBudget', { min: dailyMinutesBudget })}
                  <button type="button" onClick={onReorganizeOverdue} className="mt-2 block rounded-full bg-[#4E6E35] px-3 py-2 text-white">{({br:'Redistribuir tarefas',us:'Reschedule tasks',de:'Aufgaben neu verteilen',es:'Redistribuir tareas',mx:'Redistribuir tareas'})[market]}</button>
                </div>
              )}

              <div className="divide-y divide-[#EED6BA]/70">
                {todayChallengeSummary.items.map((item) => {
                  const disabled = !!item.blockedReason;
                  return (
                    <button
                      key={`${item.participationId}-${item.mission.activeId}`}
                      type="button"
                      disabled={disabled}
                      onClick={() =>
                        onToggleChallengeMission(item.participationId, item.mission.originalId)
                      }
                      className={`w-full py-2.5 flex items-center justify-between gap-3 text-left ${
                        disabled ? 'opacity-65 cursor-default' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center border shrink-0 ${
                            item.completed
                              ? 'bg-[#5D803E] border-[#5D803E] text-white'
                              : 'bg-[#FFFDF9] border-[#C9D2C0] text-transparent'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-bold truncate ${
                              item.completed ? 'line-through text-[#6B5A48]' : 'text-[#243924]'
                            }`}
                          >
                            {item.mission.title[market] || item.mission.title.br}
                          </p>
                          <p className="text-[11px] text-[#6B5A48] tabular-nums truncate">
                            {item.challengeTitle[market] || item.challengeTitle.br} · {item.mission.estimatedMinutes} min
                            {item.reusedFromRoutine ? ` · ${t(market, 'challenges.routineReused')}` : ''}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Upcoming Days Summary Cards matching Image 9 */}
          {viewMode === 'weekly' && (
            <div className="space-y-2.5">
              {weekDates
                .filter((d) => d.iso > selectedDate)
                .slice(0, 3)
                .map((d) => {
                  const dayTasks = tasks.filter((tk) => tk.scheduledDate === d.iso);
                  const done = dayTasks.filter((tk) => isTaskCompletedOnDate(tk, d.iso)).length;
                  const pct = dayTasks.length > 0 ? Math.round((done / dayTasks.length) * 100) : 0;
                  const firstTask = dayTasks[0];
                  const firstTitle = firstTask
                    ? firstTask.titleKey
                      ? t(market, firstTask.titleKey)
                      : firstTask.customTitle
                    : t(market, 'routine.noTasksDay');
                  return (
                    <button
                      key={d.iso}
                      type="button"
                      onClick={() => setSelectedDate(d.iso)}
                      className="w-full rounded-2xl bg-[#FFFDF9] border border-[#E8DFD1] p-3.5 flex items-center justify-between gap-3 hover:bg-[#FAF5ED] transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-xl bg-[#FAF0E2] flex flex-col items-center justify-center shrink-0">
                          <span className="text-[10px] font-bold text-[#6B5A48]">
                            {t(market, `day.${d.dow}`)}
                          </span>
                          <span className="font-display text-sm font-extrabold text-[#243924] tabular-nums">
                            {d.dayNum}
                          </span>
                        </div>
                        <div className="text-left min-w-0">
                          <p className="text-sm font-extrabold text-[#243924] truncate">
                            {dayTasks.length} tarefas programadas
                          </p>
                          <p className="text-xs text-[#6B7666] truncate">{firstTitle}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <span className="text-xs font-extrabold text-[#243924] tabular-nums">
                            {pct}%
                          </span>
                          <div className="w-16 h-1.5 rounded-full bg-[#ECE6DA] mt-1 overflow-hidden">
                            <div
                              className="h-full bg-[#5D803E] rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#8A9284]" />
                      </div>
                    </button>
                  );
                })}
            </div>
          )}
        </>
      )}

      {/* Monthly View */}
      {viewMode === 'monthly' && (
        <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-extrabold text-[#243924]">
              Visão mensal de consistência
            </h2>
            <span className="text-xs font-bold text-[#4E6E35]">30 dias</span>
          </div>
          <div className="grid grid-cols-6 sm:grid-cols-10 gap-2">
            {monthDays.map((day) => {
              const completed = day <= 20;
              return (
                <div
                  key={day}
                  className={`rounded-2xl p-2.5 flex flex-col items-center justify-center border ${
                    completed
                      ? 'bg-[#E7EFE0] border-[#C8D9B8]'
                      : 'bg-[#FAF5ED] border-[#E8DFD1]'
                  }`}
                >
                  <span className="text-xs font-extrabold text-[#243924] tabular-nums">
                    {day}
                  </span>
                  <span className="mt-1">
                    {completed ? (
                      <Check className="w-3.5 h-3.5 text-[#4E6E35]" />
                    ) : (
                      <span className="w-2.5 h-2.5 rounded-full border border-[#C9C1B2] inline-block" />
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Annual View */}
      {viewMode === 'annual' && (
        <div className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-5 space-y-4">
          <h2 className="font-display text-lg font-extrabold text-[#243924]">
            Planejamento anual por mês
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {annualMonths.map((label, idx) => (
              <div
                key={label}
                className={`rounded-2xl p-4 border ${
                  idx % 2 === 0
                    ? 'bg-[#E7EFE0]/70 border-[#DCE6D2]'
                    : 'bg-[#FBEAD6]/60 border-[#EED6BA]'
                }`}
              >
                <p className="text-sm font-extrabold text-[#243924]">{label}</p>
                <p className="text-xs text-[#556352] mt-1">
                  Manutenção profunda leve distribuída em 4 semanas.
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Create / Edit Task Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveTask}
            className="w-full max-w-md rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-extrabold text-[#243924]">
                {editingTask ? t(market, 'routine.editTask') : t(market, 'routine.newTask')}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#FAF5ED] flex items-center justify-center"
                aria-label="Fechar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#4A5847] mb-1">Tarefa</label>
              <input
                type="text"
                required
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="Ex.: Limpar filtro do ar"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-sm font-semibold"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#4A5847] mb-1">Cômodo</label>
                <select
                  value={formRoomId}
                  onChange={(e) => setFormRoomId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-xs font-bold"
                >
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.nameKey ? t(market, r.nameKey) : r.customName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4A5847] mb-1">Data</label>
                <input
                  type="date"
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-xs font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-bold text-[#4A5847] mb-1">Minutos</label>
                <input
                  type="number"
                  min={2}
                  max={120}
                  value={formMinutes}
                  onChange={(e) => setFormMinutes(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4A5847] mb-1">Recorrência</label>
                <select
                  value={formRecurrence}
                  onChange={(e) => setFormRecurrence(e.target.value as TaskRecurrence)}
                  className="w-full px-2.5 py-2 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-xs font-bold"
                >
                  <option value="daily">Diária</option>
                  <option value="weekly">Semanal</option>
                  <option value="biweekly">Quinzenal</option>
                  <option value="monthly">Mensal</option>
                  <option value="once">Única</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4A5847] mb-1">Prioridade</label>
                <select
                  value={formPriority}
                  onChange={(e) => setFormPriority(e.target.value as TaskPriority)}
                  className="w-full px-2.5 py-2 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-xs font-bold"
                >
                  <option value="low">Baixa</option>
                  <option value="medium">Média</option>
                  <option value="high">Alta</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#4A5847] mb-1">Categoria</label>
                <select
                  value={formFrequency}
                  onChange={(e) => setFormFrequency(e.target.value as TaskFrequency)}
                  className="w-full px-3 py-2 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-xs font-bold"
                >
                  <option value="daily">Limpeza diária</option>
                  <option value="weekly">Limpeza semanal</option>
                  <option value="deep">Limpeza profunda</option>
                  <option value="organization">Organização</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4A5847] mb-1">Lembrete</label>
                <input
                  type="time"
                  value={formReminder}
                  onChange={(e) => setFormReminder(e.target.value)}
                  className="w-full px-3 py-2 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-xs font-bold"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#4E6E35] hover:bg-[#3F5B29] text-white font-bold text-sm"
            >
              Salvar tarefa
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
