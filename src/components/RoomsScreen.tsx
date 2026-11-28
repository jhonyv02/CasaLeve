import React, {useState} from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Home,
  Plus,
  X,
} from 'lucide-react';
import {t} from '../core/i18n';
import {isTaskCompletedOnDate} from '../core/routineEngine';
import type {CleaningTask, MarketSlug, Room, RoomType, TaskFrequency} from '../core/types';
import {AccentDashes, TaskLineArtIcon} from './CasaLeveLogo';
import {HeroBanner} from './HeroBanner';

interface RoomsScreenProps {
  market: MarketSlug;
  todayStr: string;
  rooms: Room[];
  tasks: CleaningTask[];
  onToggleTask: (taskId: string, dateStr?: string) => void;
  onAddRoom: (room: Omit<Room, 'id'>) => void;
}

export const RoomsScreen: React.FC<RoomsScreenProps> = ({
  market,
  todayStr,
  rooms,
  tasks,
  onToggleTask,
  onAddRoom,
}) => {
  const [expandedRoomId, setExpandedRoomId] = useState<string>(rooms[0]?.id || 'room-kitchen');
  const [frequencyFilter, setFrequencyFilter] = useState<'all' | TaskFrequency>('all');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomType, setNewRoomType] = useState<RoomType>('custom');
  const [newRoomMinutes, setNewRoomMinutes] = useState(15);

  const handleAddRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;
    onAddRoom({
      type: newRoomType,
      customName: newRoomName.trim(),
      icon: 'home',
      accent: rooms.length % 2 === 0 ? 'sage' : 'peach',
      estimatedMinutes: newRoomMinutes,
    });
    setNewRoomName('');
    setAddModalOpen(false);
  };

  const filters: Array<'all' | TaskFrequency> = [
    'all',
    'daily',
    'weekly',
    'deep',
    'organization',
  ];

  return (
    <div className="space-y-4">
      <HeroBanner
        title={
          <span className="inline-flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-[#FBEAD6] flex items-center justify-center">
              <Home className="w-5 h-5 text-[#D98A4E]" />
            </span>
            {t(market, 'rooms.title')}
          </span>
        }
        subtitle={t(market, 'rooms.subtitle')}
        rightSlot={
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#4E6E35] text-white text-xs font-bold shadow-xs hover:bg-[#3F5B29]"
          >
            <Plus className="w-4 h-4" />
            <span>{t(market, 'rooms.addRoom')}</span>
          </button>
        }
      />

      {/* Category filter bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {filters.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFrequencyFilter(f)}
            className={`px-3.5 py-2 rounded-full text-xs font-bold transition-colors whitespace-nowrap ${
              frequencyFilter === f
                ? 'bg-[#4E6E35] text-white'
                : 'bg-[#FFFDF9] border border-[#E8DFD1] text-[#556352]'
            }`}
          >
            {t(market, `rooms.filter.${f}`)}
          </button>
        ))}
      </div>

      {/* Expandable Room Cards matching Image 7 */}
      <div className="space-y-3">
        {rooms.map((room) => {
          const isOpen = expandedRoomId === room.id;
          const roomTasks = tasks.filter(
            (tk) =>
              tk.roomId === room.id &&
              (frequencyFilter === 'all' || tk.frequency === frequencyFilter)
          );
          const allRoomTasks = tasks.filter((tk) => tk.roomId === room.id);
          const doneCount = allRoomTasks.filter((tk) =>
            isTaskCompletedOnDate(tk, todayStr)
          ).length;
          const pct =
            allRoomTasks.length > 0
              ? Math.round((doneCount / allRoomTasks.length) * 100)
              : 0;
          const roomLabel = room.nameKey ? t(market, room.nameKey) : room.customName || 'Cômodo';
          const headerBg = room.accent === 'sage' ? 'bg-[#E7EFE0]' : 'bg-[#FBEAD6]';

          return (
            <div
              key={room.id}
              className="rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] overflow-hidden shadow-xs"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setExpandedRoomId(isOpen ? '' : room.id)}
                className={`w-full ${headerBg} p-4 sm:p-5 flex items-center justify-between gap-4 text-left transition-colors`}
              >
                <div className="flex items-center gap-3.5 flex-1 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-[#FFFDF9]/80 flex items-center justify-center shrink-0">
                    <TaskLineArtIcon
                      type={
                        room.type === 'kitchen'
                          ? 'jars'
                          : room.type === 'bathroom'
                          ? 'bath'
                          : room.type === 'bedroom'
                          ? 'bed'
                          : room.type === 'living_room'
                          ? 'sofa'
                          : room.type === 'laundry'
                          ? 'washer'
                          : room.type === 'office'
                          ? 'desk'
                          : 'plant'
                      }
                      className="w-6 h-6 text-[#4E6E35]"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-lg font-extrabold text-[#243924] inline-flex items-center gap-1.5">
                        {roomLabel}
                        {isOpen && <AccentDashes className="w-4 h-4" />}
                      </span>
                      <span className="font-display text-base font-extrabold text-[#243924] tabular-nums">
                        {pct}%
                      </span>
                    </div>
                    <div className="mt-2 h-2.5 rounded-full bg-black/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#5D803E] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
                <span className="text-[#4A5847] shrink-0">
                  {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </span>
              </button>

              {isOpen && (
                <div className="p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#6B7666]">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Clock className="w-3.5 h-3.5 text-[#4E6E35]" />
                      Tempo médio: {room.estimatedMinutes} min
                    </span>
                    <span>
                      {doneCount}/{allRoomTasks.length} concluídas
                    </span>
                  </div>

                  {roomTasks.length === 0 ? (
                    <p className="text-xs text-[#6B7666] py-3 text-center">
                      Nenhuma tarefa neste filtro para {roomLabel}.
                    </p>
                  ) : (
                    <div className="divide-y divide-[#EFE7DA]">
                      {roomTasks.map((task) => {
                        const done = isTaskCompletedOnDate(task, todayStr);
                        const title = task.titleKey
                          ? t(market, task.titleKey)
                          : task.customTitle || 'Tarefa';
                        return (
                          <button
                            key={task.id}
                            type="button"
                            onClick={() => onToggleTask(task.id, todayStr)}
                            className="w-full py-3 flex items-center justify-between gap-3 text-left min-h-[48px]"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span
                                className={`w-6 h-6 rounded-full flex items-center justify-center border shrink-0 transition-colors ${
                                  done
                                    ? 'bg-[#5D803E] border-[#5D803E] text-white'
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
                                <p className="text-[11px] text-[#8A9284]">
                                  {t(market, `rooms.filter.${task.frequency}`)} · {task.estimatedMinutes} min
                                </p>
                              </div>
                            </div>
                            <TaskLineArtIcon type={task.iconType} className="w-6 h-6 text-[#6D815C] shrink-0" />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Room Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleAddRoom}
            className="w-full max-w-sm rounded-3xl bg-[#FFFDF9] border border-[#E8DFD1] p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-extrabold text-[#243924]">
                {t(market, 'rooms.addRoom')}
              </h2>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#FAF5ED] flex items-center justify-center"
                aria-label="Fechar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#4A5847] mb-1">
                Nome do cômodo
              </label>
              <input
                type="text"
                required
                value={newRoomName}
                onChange={(e) => setNewRoomName(e.target.value)}
                placeholder="Ex.: Brinquedoteca ou Varanda"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-sm font-semibold"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#4A5847] mb-1">Tipo</label>
                <select
                  value={newRoomType}
                  onChange={(e) => setNewRoomType(e.target.value as RoomType)}
                  className="w-full px-3 py-2.5 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-xs font-bold"
                >
                  <option value="custom">Personalizado</option>
                  <option value="office">Escritório</option>
                  <option value="garage">Garagem</option>
                  <option value="outdoor">Área externa</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#4A5847] mb-1">Tempo (min)</label>
                <input
                  type="number"
                  min={5}
                  max={90}
                  value={newRoomMinutes}
                  onChange={(e) => setNewRoomMinutes(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-2xl bg-[#FAF5ED] border border-[#E8DFD1] text-xs font-bold"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#4E6E35] text-white font-bold text-sm"
            >
              Salvar cômodo
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
