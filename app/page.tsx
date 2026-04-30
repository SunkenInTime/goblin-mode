"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { makeFunctionReference } from "convex/server";
import { useMutation, useQuery } from "convex/react";
import type { DateSelectArg, EventClickArg, EventContentArg, EventDropArg } from "@fullcalendar/core";
import {
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  Grid2X2,
  ListTodo,
  Menu,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  Sun,
  TextCursorInput,
  Users,
} from "lucide-react";

type Task = {
  _id: string;
  title: string;
  completed: boolean;
  start?: string;
  end?: string;
  category?: string;
  color?: string;
};

const hasConvex = Boolean(process.env.NEXT_PUBLIC_CONVEX_URL);

const api = {
  tasks: {
    list: makeFunctionReference<"query", Record<string, never>, Task[]>("tasks:list"),
    seedDefaults: makeFunctionReference<"mutation", Record<string, never>, { seeded: boolean }>("tasks:seedDefaults"),
    normalizeLegacyTimestamps: makeFunctionReference<"mutation", Record<string, never>, { updated: number }>(
      "tasks:normalizeLegacyTimestamps",
    ),
    createTask: makeFunctionReference<
      "mutation",
      { title: string; start?: string; end?: string; durationMinutes?: number; category?: string; color?: string },
      string
    >("tasks:createTask"),
    setCompleted: makeFunctionReference<"mutation", { id: string; completed: boolean }, null>("tasks:setCompleted"),
    rescheduleTask: makeFunctionReference<"mutation", { id: string; start: string; end: string }, null>(
      "tasks:rescheduleTask",
    ),
  },
};

const fixedEvents = [
  calendarEvent("Discusion Math 152", "2026-04-27T11:00:00", "2026-04-27T11:50:00", "event-green", "11 - 11:50 am"),
  calendarEvent("Discrete Structures CMSC 203", "2026-04-30T10:00:00", "2026-04-30T11:15:00", "event-cream", "10 - 11:15 am"),
  calendarEvent("CMSC 202 DIS", "2026-04-30T13:00:00", "2026-04-30T13:50:00", "event-lilac", "1 - 1:50 pm"),
  calendarEvent("CMSC 202", "2026-04-30T16:00:00", "2026-04-30T17:15:00", "event-lilac", "4 - 5:15 pm"),
  calendarEvent("JPNS 102", "2026-04-30T17:30:00", "2026-04-30T18:45:00", "event-blue", "5:30 - 6:45 pm"),
  calendarEvent("Discusion Math 152", "2026-05-01T11:00:00", "2026-05-01T11:50:00", "event-green", "11 - 11:50 am"),
];

const offlineTasks: Task[] = [
  task("offline-1", "edit claude video", "2026-04-29T12:15:00", "2026-04-29T13:30:00"),
  task("offline-2", "tiktok make", "2026-04-29T13:45:00", "2026-04-29T14:15:00"),
  task("offline-3", "japanese catch up", "2026-04-29T14:30:00", "2026-04-29T15:45:00"),
];

function calendarEvent(title: string, start: string, end: string, className: string, meta: string) {
  return { title, start, end, classNames: [className], extendedProps: { meta } };
}

function task(_id: string, title: string, start: string, end: string): Task {
  return { _id, title, start, end, completed: false, category: "Video Ideas", color: "green" };
}

function durationLabel(start?: string, end?: string) {
  if (!start || !end) return "unscheduled";
  const minutes = Math.max(15, Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000));
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return hours ? `${hours}h${rest ? ` ${rest}m` : ""}` : `${rest}m`;
}

function timeLabel(value?: string) {
  if (!value) return "later";
  return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date(value));
}

function toLocalDateTimeString(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:00`;
}

function renderEventContent(info: EventContentArg) {
  const { checked, meta, task } = info.event.extendedProps;

  return (
    <div className="event-inner">
      <div className="event-title-row">
        {checked ? <Check size={13} /> : task ? <Circle size={13} /> : null}
        <span>{info.event.title}</span>
        {task ? <span className="event-chip">v</span> : null}
      </div>
      <div className="event-meta">{meta}</div>
    </div>
  );
}

export default function Home() {
  if (!hasConvex) {
    return <TaskApp offline initialTasks={offlineTasks} />;
  }

  return <ConvexTaskApp />;
}

function ConvexTaskApp() {
  const tasks = useQuery(api.tasks.list, {}) ?? [];
  const seedDefaults = useMutation(api.tasks.seedDefaults);
  const normalizeLegacyTimestamps = useMutation(api.tasks.normalizeLegacyTimestamps);
  const createTask = useMutation(api.tasks.createTask);
  const setCompleted = useMutation(api.tasks.setCompleted);
  const rescheduleTask = useMutation(api.tasks.rescheduleTask);

  useEffect(() => {
    void seedDefaults({}).then(() => normalizeLegacyTimestamps({}));
  }, [normalizeLegacyTimestamps, seedDefaults]);

  return (
    <TaskApp
      initialTasks={tasks}
      onAddTask={(input) => createTask(input)}
      onToggleTask={(id, completed) => setCompleted({ id, completed })}
      onMoveTask={(id, start, end) => rescheduleTask({ id, start, end })}
    />
  );
}

function TaskApp({
  initialTasks,
  offline,
  onAddTask,
  onToggleTask,
  onMoveTask,
}: {
  initialTasks: Task[];
  offline?: boolean;
  onAddTask?: (input: { title: string; start?: string; end?: string; durationMinutes?: number }) => Promise<unknown>;
  onToggleTask?: (id: string, completed: boolean) => Promise<unknown>;
  onMoveTask?: (id: string, start: string, end: string) => Promise<unknown>;
}) {
  const [taskPanelWidth, setTaskPanelWidth] = useState(420);
  const [isCompactCalendar, setIsCompactCalendar] = useState(false);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftStart, setDraftStart] = useState("2026-04-29T15:45");
  const [selectedSlot, setSelectedSlot] = useState<{ start: string; end: string } | null>(null);
  const [slotTitle, setSlotTitle] = useState("");
  const [localTasks, setLocalTasks] = useState(initialTasks);
  const tasks = offline ? localTasks : initialTasks;

  useEffect(() => {
    const syncViewport = () => setIsCompactCalendar(window.innerWidth < 640);
    syncViewport();
    window.addEventListener("resize", syncViewport);
    return () => window.removeEventListener("resize", syncViewport);
  }, []);

  const scheduledTasks = tasks.filter((task) => task.start);
  const nextTasks = scheduledTasks.filter((task) => !task.completed).sort((a, b) => String(a.start).localeCompare(String(b.start)));
  const calendarEvents = [
    ...fixedEvents,
    ...scheduledTasks.map((task) => ({
      id: task._id,
      title: task.title,
      start: task.start,
      end: task.end,
      classNames: [`event-${task.color ?? "green"}`],
      extendedProps: { meta: durationLabel(task.start, task.end), checked: task.completed, task: true },
    })),
  ];

  const startResize = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    const startX = event.clientX;
    const startWidth = taskPanelWidth;
    const onPointerMove = (moveEvent: PointerEvent) => {
      const viewportLimit = Math.floor(window.innerWidth * 0.48);
      setTaskPanelWidth(Math.min(560, viewportLimit, Math.max(280, startWidth + moveEvent.clientX - startX)));
    };
    const onPointerUp = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      document.body.classList.remove("is-resizing-panel");
    };
    document.body.classList.add("is-resizing-panel");
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  }, [taskPanelWidth]);

  const addTask = async (start = draftStart, title = draftTitle) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const startIso = toLocalDateTimeString(new Date(start));
    const endIso = toLocalDateTimeString(new Date(new Date(startIso).getTime() + 45 * 60000));

    if (offline) {
      setLocalTasks((current) => [...current, { _id: crypto.randomUUID(), title: trimmed, completed: false, start: startIso, end: endIso, category: "Video Ideas", color: "green" }]);
    } else {
      await onAddTask?.({ title: trimmed, start: startIso, end: endIso });
    }
    setDraftTitle("");
  };

  const addSelectedSlotTask = async () => {
    if (!selectedSlot) return;
    const trimmed = slotTitle.trim();
    if (!trimmed) return;

    if (offline) {
      setLocalTasks((current) => [
        ...current,
        {
          _id: crypto.randomUUID(),
          title: trimmed,
          completed: false,
          start: selectedSlot.start,
          end: selectedSlot.end,
          category: "Video Ideas",
          color: "green",
        },
      ]);
    } else {
      await onAddTask?.({ title: trimmed, start: selectedSlot.start, end: selectedSlot.end });
    }

    setSlotTitle("");
    setSelectedSlot(null);
  };

  const toggleTask = async (task: Task) => {
    if (offline) {
      setLocalTasks((current) => current.map((item) => (item._id === task._id ? { ...item, completed: !item.completed } : item)));
    } else {
      await onToggleTask?.(task._id, !task.completed);
    }
  };

  const moveTask = async (id: string, start: Date, end: Date | null) => {
    const endDate = end ?? new Date(start.getTime() + 45 * 60000);
    if (offline) {
      setLocalTasks((current) => current.map((task) => (task._id === id ? { ...task, start: toLocalDateTimeString(start), end: toLocalDateTimeString(endDate) } : task)));
    } else {
      await onMoveTask?.(id, toLocalDateTimeString(start), toLocalDateTimeString(endDate));
    }
  };

  return (
    <main className="calendar-shell">
      <header className="topbar">
        <div className="topbar-left">
          <Image className="brand-icon" src="/icons/goblin-icon-64.png" alt="Goblin Mode" width={30} height={30} priority />
          <Menu size={17} />
        </div>
        <div className="command-wrap">
          <Search size={16} />
          <button className="command-bar"><Sparkles size={20} /><span>{offline ? "Convex URL needed" : "Command Bar"}</span></button>
          <Bell size={16} />
        </div>
        <div className="topbar-right" />
      </header>

      <div className="workspace" style={{ "--task-panel-width": `${taskPanelWidth}px` } as React.CSSProperties}>
        <aside className="icon-rail">
          <RailIcon active badge={String(tasks.length)} icon={<ListTodo size={18} />} />
          <RailIcon badge={String(scheduledTasks.length)} icon={<CalendarDays size={18} />} />
          <RailIcon icon={<Grid2X2 size={18} />} />
          <RailIcon icon={<Menu size={18} />} />
          <div className="rail-spacer" />
          <RailIcon icon={<SlidersHorizontal size={18} />} />
          <RailIcon icon={<Sun size={18} />} />
          <RailIcon active icon={<Users size={18} />} />
        </aside>

        <aside className="task-panel">
          <div className="panel-head">
            <button className="today-button">Today <ChevronDown size={16} /></button>
            <SlidersHorizontal size={17} />
          </div>

          <form className="add-task-form" onSubmit={(event) => { event.preventDefault(); void addTask(); }}>
            <input value={draftTitle} onChange={(event) => setDraftTitle(event.target.value)} placeholder="Add new task" />
            <input type="datetime-local" value={draftStart} onChange={(event) => setDraftStart(event.target.value)} />
            <button className="add-task" type="submit"><Plus size={18} /><span>Add</span><kbd>C</kbd></button>
          </form>

          <section className="task-section">
            <div className="section-title">
              <span>Scheduled on calendar</span><b>{scheduledTasks.length}</b><small>{durationLabel("2026-04-29T00:00:00", new Date(new Date("2026-04-29T00:00:00").getTime() + scheduledTasks.length * 45 * 60000).toISOString())}</small><ChevronDown size={16} />
            </div>
            {scheduledTasks.map((task) => (
              <label className="task-row" key={task._id}>
                <button className={task.completed ? "checkbox checked" : "checkbox"} type="button" onClick={() => void toggleTask(task)} aria-label={`Toggle ${task.title}`}>
                  {task.completed ? <Check size={12} /> : null}
                </button>
                <span className={task.completed ? "task-name done" : "task-name"}>{task.title}</span>
                <span className="pill">{timeLabel(task.start)}</span>
                <span className="pill">{durationLabel(task.start, task.end)}</span>
                <span className="tag"><Sparkles size={12} /> {task.category ?? "Video Ideas"}</span>
              </label>
            ))}
          </section>

          <section className="next-card">
            <div className="next-head"><span>Next</span><small>{nextTasks.length ? `${timeLabel(nextTasks[0].start)}` : "clear"}</small></div>
            <label className="task-row compact"><span className="checkbox" /><span className="task-name">{nextTasks[0]?.title ?? "No upcoming tasks"}</span></label>
            {nextTasks[1] ? <div className="nested-next"><span>Next</span><span className="checkbox tiny" /><span>{nextTasks[1].title}</span><small>{timeLabel(nextTasks[1].start)}</small></div> : null}
          </section>

          <button className="week-button"><kbd>W</kbd>Week<span>{scheduledTasks.length}</span></button>
        </aside>

        <div className="panel-resizer" role="separator" aria-label="Resize task panel" aria-orientation="vertical" onPointerDown={startResize} />

        <section className="calendar-area">
          <div className="calendar-toolbar">
            <div className="date-group"><ChevronLeft size={18} /><h1>Apr 2026</h1><span>W17</span></div>
            <div className="calendar-actions"><TextCursorInput size={17} /><ChevronLeft size={18} /><ChevronRight size={18} /><button className="toggle" aria-label="Calendar focus enabled" /><CalendarDays size={17} /></div>
          </div>

          <div className="calendar-card">
            {selectedSlot ? (
              <form
                className="slot-composer"
                onSubmit={(event) => {
                  event.preventDefault();
                  void addSelectedSlotTask();
                }}
              >
                <span>{timeLabel(selectedSlot.start)}</span>
                <input
                  autoFocus
                  value={slotTitle}
                  onChange={(event) => setSlotTitle(event.target.value)}
                  placeholder="Task for this slot"
                />
                <button type="submit">Add</button>
                <button
                  type="button"
                  aria-label="Close slot composer"
                  onClick={() => {
                    setSlotTitle("");
                    setSelectedSlot(null);
                  }}
                >
                  x
                </button>
              </form>
            ) : null}
            <FullCalendar
              plugins={[timeGridPlugin, interactionPlugin]}
              key={isCompactCalendar ? "oneDay" : "twoDay"}
              initialView={isCompactCalendar ? "oneDay" : "twoDay"}
              views={{ oneDay: { type: "timeGrid", duration: { days: 1 } }, twoDay: { type: "timeGrid", duration: { days: 2 } } }}
              initialDate="2026-04-29"
              events={calendarEvents}
              eventContent={renderEventContent}
              eventClick={(info: EventClickArg) => {
                const task = tasks.find((item) => item._id === info.event.id);
                if (task) void toggleTask(task);
              }}
              eventDrop={(info: EventDropArg) => {
                if (!info.event.id || !info.event.start) return;
                void moveTask(info.event.id, info.event.start, info.event.end);
              }}
              select={(info: DateSelectArg) => {
                setSelectedSlot({
                  start: toLocalDateTimeString(info.start),
                  end: toLocalDateTimeString(info.end),
                });
              }}
              headerToolbar={false}
              allDaySlot={false}
              nowIndicator
              now="2026-04-29T14:09:00"
              slotMinTime="10:00:00"
              slotMaxTime="22:00:00"
              slotDuration="01:00:00"
              snapDuration="00:15:00"
              slotLabelFormat={{ hour: "numeric", minute: "2-digit", omitZeroMinute: true, meridiem: "short" }}
              dayHeaderFormat={{ weekday: "short", day: "numeric" }}
              height="100%"
              editable
              selectable
              selectMirror
            />
          </div>
        </section>
      </div>
    </main>
  );
}

function RailIcon({ icon, active, badge }: { icon: React.ReactNode; active?: boolean; badge?: string }) {
  return <button className={active ? "rail-icon active" : "rail-icon"}>{icon}{badge ? <span className="badge">{badge}</span> : null}</button>;
}
