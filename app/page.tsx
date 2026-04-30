"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import type { EventContentArg } from "@fullcalendar/core";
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

const tasks = [
  { title: "edit claude video", time: "12:15 pm", duration: "1h 15m" },
  { title: "tiktok make", time: "1:45 pm", duration: "30m" },
  { title: "japanese catch up", time: "2:30 pm", duration: "1h 15m" },
];

const events = [
  {
    title: "Discusion Math 152",
    start: "2026-04-27T11:00:00",
    end: "2026-04-27T11:50:00",
    classNames: ["event-green"],
    extendedProps: { meta: "11 - 11:50 am" },
  },
  {
    title: "Edit yesterday's video",
    start: "2026-04-28T11:30:00",
    end: "2026-04-28T12:30:00",
    classNames: ["event-pink"],
    extendedProps: { meta: "11:30" },
  },
  {
    title: "video review",
    start: "2026-04-28T13:15:00",
    end: "2026-04-28T13:45:00",
    classNames: ["event-sage"],
    extendedProps: { meta: "30m", checked: true },
  },
  {
    title: "Math Exam Study",
    start: "2026-04-28T14:40:00",
    end: "2026-04-28T15:40:00",
    classNames: ["event-paper"],
    extendedProps: { meta: "1h", checked: true },
  },
  {
    title: "Fraud JP HW and look over study stuff",
    start: "2026-04-28T15:55:00",
    end: "2026-04-28T17:15:00",
    classNames: ["event-pink"],
    extendedProps: { meta: "1h 15m", checked: true },
  },
  {
    title: "JPNS 102",
    start: "2026-04-28T17:30:00",
    end: "2026-04-28T18:45:00",
    classNames: ["event-blue"],
    extendedProps: { meta: "5:30 - 6:45 pm" },
  },
  {
    title: "Discusion Math 152",
    start: "2026-04-29T11:00:00",
    end: "2026-04-29T11:50:00",
    classNames: ["event-green"],
    extendedProps: { meta: "11 - 11:50 am" },
  },
  {
    title: "edit claude video",
    start: "2026-04-29T12:15:00",
    end: "2026-04-29T13:30:00",
    classNames: ["event-green"],
    extendedProps: { meta: "1h 15m", task: true },
  },
  {
    title: "tiktok make",
    start: "2026-04-29T13:45:00",
    end: "2026-04-29T14:15:00",
    classNames: ["event-green"],
    extendedProps: { meta: "30m", task: true },
  },
  {
    title: "japanese catch up",
    start: "2026-04-29T14:30:00",
    end: "2026-04-29T15:45:00",
    classNames: ["event-green"],
    extendedProps: { meta: "1h 15m", task: true },
  },
  {
    title: "Discrete Structures CMSC 203",
    start: "2026-04-30T10:00:00",
    end: "2026-04-30T11:15:00",
    classNames: ["event-cream"],
    extendedProps: { meta: "10 - 11:15 am" },
  },
  {
    title: "CMSC 202 DIS",
    start: "2026-04-30T13:00:00",
    end: "2026-04-30T13:50:00",
    classNames: ["event-lilac"],
    extendedProps: { meta: "1 - 1:50 pm" },
  },
  {
    title: "CMSC 202",
    start: "2026-04-30T16:00:00",
    end: "2026-04-30T17:15:00",
    classNames: ["event-lilac"],
    extendedProps: { meta: "4 - 5:15 pm" },
  },
  {
    title: "JPNS 102",
    start: "2026-04-30T17:30:00",
    end: "2026-04-30T18:45:00",
    classNames: ["event-blue"],
    extendedProps: { meta: "5:30 - 6:45 pm" },
  },
  {
    title: "Discusion Math 152",
    start: "2026-05-01T11:00:00",
    end: "2026-05-01T11:50:00",
    classNames: ["event-green"],
    extendedProps: { meta: "11 - 11:50 am" },
  },
];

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
  const [taskPanelWidth, setTaskPanelWidth] = useState(420);
  const [isCompactCalendar, setIsCompactCalendar] = useState(false);

  useEffect(() => {
    const syncViewport = () => {
      setIsCompactCalendar(window.innerWidth < 640);
    };

    syncViewport();
    window.addEventListener("resize", syncViewport);

    return () => window.removeEventListener("resize", syncViewport);
  }, []);

  const startResize = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    const startX = event.clientX;
    const startWidth = taskPanelWidth;

    const onPointerMove = (moveEvent: PointerEvent) => {
      const viewportLimit = Math.floor(window.innerWidth * 0.48);
      const nextWidth = Math.min(560, viewportLimit, Math.max(280, startWidth + moveEvent.clientX - startX));
      setTaskPanelWidth(nextWidth);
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

  return (
    <main className="calendar-shell">
      <header className="topbar">
        <div className="topbar-left">
          <Image
            className="brand-icon"
            src="/icons/goblin-icon-64.png"
            alt="Goblin Mode"
            width={30}
            height={30}
            priority
          />
          <Menu size={17} />
        </div>
        <div className="command-wrap">
          <Search size={16} />
          <button className="command-bar">
            <Sparkles size={20} />
            <span>Command Bar</span>
          </button>
          <Bell size={16} />
        </div>
        <div className="topbar-right" />
      </header>

      <div
        className="workspace"
        style={{ "--task-panel-width": `${taskPanelWidth}px` } as React.CSSProperties}
      >
        <aside className="icon-rail">
          <RailIcon active badge="8" icon={<ListTodo size={18} />} />
          <RailIcon badge="3" icon={<CalendarDays size={18} />} />
          <RailIcon icon={<Grid2X2 size={18} />} />
          <RailIcon icon={<Menu size={18} />} />
          <div className="rail-spacer" />
          <RailIcon icon={<SlidersHorizontal size={18} />} />
          <RailIcon icon={<Sun size={18} />} />
          <RailIcon active icon={<Users size={18} />} />
        </aside>

        <aside className="task-panel">
          <div className="panel-head">
            <button className="today-button">
              Today <ChevronDown size={16} />
            </button>
            <SlidersHorizontal size={17} />
          </div>

          <button className="add-task">
            <Plus size={18} /> Add new task <kbd>C</kbd>
          </button>

          <section className="task-section">
            <div className="section-title">
              <span>Scheduled on calendar</span>
              <b>3</b>
              <small>3h</small>
              <ChevronDown size={16} />
            </div>
            {tasks.map((task) => (
              <label className="task-row" key={task.title}>
                <span className="checkbox" />
                <span className="task-name">{task.title}</span>
                <span className="pill">{task.time}</span>
                <span className="pill">{task.duration}</span>
                <span className="tag"><Sparkles size={12} /> Video Ideas</span>
              </label>
            ))}
          </section>

          <section className="next-card">
            <div className="next-head">
              <span>Next</span>
              <small>6m left</small>
            </div>
            <label className="task-row compact">
              <span className="checkbox" />
              <span className="task-name">tiktok make</span>
            </label>
            <div className="nested-next">
              <span>Next</span>
              <span className="checkbox tiny" />
              <span>japanese catch up</span>
              <small>in 21m</small>
            </div>
          </section>

          <button className="week-button">
            <kbd>W</kbd>
            Week
            <span>0</span>
          </button>
        </aside>

        <div
          className="panel-resizer"
          role="separator"
          aria-label="Resize task panel"
          aria-orientation="vertical"
          onPointerDown={startResize}
        />

        <section className="calendar-area">
          <div className="calendar-toolbar">
            <div className="date-group">
              <ChevronLeft size={18} />
              <h1>Apr 2026</h1>
              <span>W17</span>
            </div>
            <div className="calendar-actions">
              <TextCursorInput size={17} />
              <ChevronLeft size={18} />
              <ChevronRight size={18} />
              <button className="toggle" aria-label="Calendar focus enabled" />
              <CalendarDays size={17} />
            </div>
          </div>

          <div className="calendar-card">
            <FullCalendar
              plugins={[timeGridPlugin, interactionPlugin]}
              key={isCompactCalendar ? "oneDay" : "twoDay"}
              initialView={isCompactCalendar ? "oneDay" : "twoDay"}
              views={{
                oneDay: {
                  type: "timeGrid",
                  duration: { days: 1 },
                },
                twoDay: {
                  type: "timeGrid",
                  duration: { days: 2 },
                },
              }}
              initialDate="2026-04-29"
              events={events}
              eventContent={renderEventContent}
              headerToolbar={false}
              allDaySlot={false}
              nowIndicator
              now="2026-04-29T14:09:00"
              slotMinTime="10:00:00"
              slotMaxTime="22:00:00"
              slotDuration="01:00:00"
              snapDuration="00:15:00"
              slotLabelFormat={{
                hour: "numeric",
                minute: "2-digit",
                omitZeroMinute: true,
                meridiem: "short",
              }}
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

function RailIcon({
  icon,
  active,
  badge,
}: {
  icon: React.ReactNode;
  active?: boolean;
  badge?: string;
}) {
  return (
    <button className={active ? "rail-icon active" : "rail-icon"}>
      {icon}
      {badge ? <span className="badge">{badge}</span> : null}
    </button>
  );
}
