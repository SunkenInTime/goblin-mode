export type TaskOperation =
  | {
      type: "createTask";
      input: {
        title: string;
        start?: string;
        end?: string;
        durationMinutes?: number;
        category?: string;
        color?: string;
      };
    }
  | {
      type: "setCompleted";
      input: {
        id: string;
        completed: boolean;
      };
    }
  | {
      type: "scheduleTask";
      input: {
        id: string;
        start: string;
        end?: string;
        durationMinutes?: number;
      };
    };

export const taskOperationDescriptions = {
  createTask: "Create a task, optionally placing it on the calendar.",
  setCompleted: "Mark a task complete or incomplete.",
  scheduleTask: "Move an existing task to a calendar start and end time.",
} as const;
