import { mutationGeneric as mutation, queryGeneric as query } from "convex/server";
import { v } from "convex/values";

const DEFAULT_DURATION_MS = 45 * 60 * 1000;

function endFromStart(start: string, durationMinutes?: number) {
  const duration = Math.max(15, durationMinutes ?? 45);
  return toLocalDateTimeInputValue(new Date(new Date(start).getTime() + duration * 60 * 1000));
}

function toLocalDateTimeInputValue(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:00`;
}

function stripLegacyUtc(value?: string) {
  return value?.endsWith("Z") ? value.slice(0, 16) + ":00" : value;
}

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("tasks").withIndex("by_start").collect();
  },
});

export const createTask = mutation({
  args: {
    title: v.string(),
    start: v.optional(v.string()),
    end: v.optional(v.string()),
    durationMinutes: v.optional(v.number()),
    category: v.optional(v.string()),
    color: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const end = args.end ?? (args.start ? endFromStart(args.start, args.durationMinutes) : undefined);

    return await ctx.db.insert("tasks", {
      title: args.title.trim(),
      completed: false,
      start: args.start,
      end,
      category: args.category ?? "Video Ideas",
      color: args.color ?? "green",
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const seedDefaults = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("tasks").first();
    if (existing) {
      return { seeded: false };
    }

    const now = Date.now();
    const seedTasks = [
      ["edit claude video", "2026-04-29T12:15:00", 75],
      ["tiktok make", "2026-04-29T13:45:00", 30],
      ["japanese catch up", "2026-04-29T14:30:00", 75],
      ["video review", "2026-04-28T13:15:00", 30],
      ["Math Exam Study", "2026-04-28T14:40:00", 60],
      ["Fraud JP HW and look over study stuff", "2026-04-28T15:55:00", 80],
    ] as const;

    for (const [title, start, durationMinutes] of seedTasks) {
      await ctx.db.insert("tasks", {
        title,
        completed: title !== "edit claude video" && title !== "tiktok make" && title !== "japanese catch up",
        start,
        end: endFromStart(start, durationMinutes),
        category: "Video Ideas",
        color: "green",
        createdAt: now,
        updatedAt: now,
      });
    }

    return { seeded: true };
  },
});

export const normalizeLegacyTimestamps = mutation({
  args: {},
  handler: async (ctx) => {
    const tasks = await ctx.db.query("tasks").collect();
    let updated = 0;

    for (const task of tasks) {
      const start = stripLegacyUtc(task.start);
      const end = stripLegacyUtc(task.end);

      if (start !== task.start || end !== task.end) {
        await ctx.db.patch(task._id, {
          start,
          end,
          updatedAt: Date.now(),
        });
        updated += 1;
      }
    }

    return { updated };
  },
});

export const setCompleted = mutation({
  args: {
    id: v.id("tasks"),
    completed: v.boolean(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      completed: args.completed,
      updatedAt: Date.now(),
    });
  },
});

export const scheduleTask = mutation({
  args: {
    id: v.id("tasks"),
    start: v.string(),
    end: v.optional(v.string()),
    durationMinutes: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      start: args.start,
      end: args.end ?? endFromStart(args.start, args.durationMinutes),
      updatedAt: Date.now(),
    });
  },
});

export const unscheduleTask = mutation({
  args: {
    id: v.id("tasks"),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      start: undefined,
      end: undefined,
      updatedAt: Date.now(),
    });
  },
});

export const rescheduleTask = mutation({
  args: {
    id: v.id("tasks"),
    start: v.string(),
    end: v.string(),
  },
  handler: async (ctx, args) => {
    const start = new Date(args.start);
    const end = new Date(args.end);
    const normalizedEnd =
      Number.isFinite(end.getTime()) && end > start
        ? args.end
        : new Date(start.getTime() + DEFAULT_DURATION_MS).toISOString();

    await ctx.db.patch(args.id, {
      start: args.start,
      end: normalizedEnd,
      updatedAt: Date.now(),
    });
  },
});
